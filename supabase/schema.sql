-- GymTrack: tablas, sincronización y seguridad (RLS).
-- Ejecútalo entero en Supabase > SQL Editor. Se puede repetir sin perder datos.
--
-- Todas las tablas comparten la misma forma, porque la app trabaja primero en
-- local y sincroniza documentos completos:
--   user_id            dueño de la fila; RLS impide ver o tocar las ajenas
--   id                 identificador generado en el dispositivo
--   data               contenido (perfil, entreno, rutina...)
--   updated_at         momento de la edición en el dispositivo; gana la más reciente
--   deleted            borrado lógico, para que el borrado llegue a otros dispositivos
--   server_updated_at  lo pone el servidor; la app lo usa para pedir solo lo nuevo

create or replace function public.gymtrack_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Un reloj adelantado no debe ganar siempre los conflictos.
  if new.updated_at > now() + interval '5 minutes' then
    new.updated_at := now();
  end if;

  -- Edición más antigua que la guardada (o reenvío de la misma): se ignora.
  if tg_op = 'UPDATE' and new.updated_at <= old.updated_at then
    return null;
  end if;

  new.server_updated_at := clock_timestamp();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles',      -- nombre, unidades, objetivo, color de acento y tema
    'workouts',      -- sesiones de entreno con sus ejercicios y series
    'routines',      -- rutinas del usuario
    'body_entries',  -- peso corporal y medidas
    'goals',         -- objetivos semanales y mensuales
    'meal_plans',    -- planes de comida
    'food_logs'      -- lo que se come cada día
  ]
  loop
    execute format($sql$
      create table if not exists public.%1$I (
        user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
        id text not null check (char_length(id) between 1 and 64),
        data jsonb not null default '{}'::jsonb
          check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 1000000),
        updated_at timestamptz not null default now(),
        deleted boolean not null default false,
        server_updated_at timestamptz not null default now(),
        primary key (user_id, id)
      )
    $sql$, t);

    execute format(
      'create index if not exists %I on public.%I (user_id, server_updated_at)',
      t || '_sync_idx', t);

    execute format('drop trigger if exists before_write on public.%I', t);
    execute format(
      'create trigger before_write before insert or update on public.%I
         for each row execute function public.gymtrack_before_write()', t);

    execute format('alter table public.%I enable row level security', t);

    -- Sin sesión no hay acceso. No se concede DELETE: la app usa borrado lógico
    -- y, si se elimina la cuenta, sus filas desaparecen en cascada.
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);

    execute format('drop policy if exists "Ver lo propio" on public.%I', t);
    execute format(
      'create policy "Ver lo propio" on public.%I for select to authenticated
         using ((select auth.uid()) = user_id)', t);

    execute format('drop policy if exists "Crear lo propio" on public.%I', t);
    execute format(
      'create policy "Crear lo propio" on public.%I for insert to authenticated
         with check ((select auth.uid()) = user_id)', t);

    execute format('drop policy if exists "Editar lo propio" on public.%I', t);
    execute format(
      'create policy "Editar lo propio" on public.%I for update to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);
  end loop;
end;
$$;

-- Borrar la propia cuenta desde la app. Sus filas de todas las tablas caen en cascada.
-- Se ejecuta con permisos del propietario, así que solo acepta a quien tiene la sesión abierta.
create or replace function public.gymtrack_delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sin sesión';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.gymtrack_delete_account() from public, anon;
grant execute on function public.gymtrack_delete_account() to authenticated;
