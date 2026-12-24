-- GymTrack: recordatorios de entreno (opcional). Ejecútalo después de schema.sql.
-- Se puede repetir sin perder datos. La programación va aparte: ver docs/recordatorios.md
--
-- Los días y la hora están en el perfil (data -> 'reminder'), que se sincroniza.
-- Aquí se guarda a qué dispositivos hay que avisar y las claves para hacerlo.

create table if not exists public.push_subscriptions (
  endpoint text primary key check (endpoint like 'https://%' and char_length(endpoint) <= 1000),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  timezone text not null,
  -- Día local del último aviso: impide repetirlo.
  last_sent_on date,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

create or replace function public.gymtrack_check_subscription()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Falla si la zona horaria no existe: una fila errónea bloquearía los avisos de todos.
  perform now() at time zone new.timezone;
  return new;
end;
$$;
drop trigger if exists check_subscription on public.push_subscriptions;
create trigger check_subscription before insert or update on public.push_subscriptions
  for each row execute function public.gymtrack_check_subscription();

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;
grant insert (endpoint, timezone), update (endpoint, timezone) on public.push_subscriptions to authenticated;
grant all on public.push_subscriptions to service_role;
-- Los proyectos nuevos de Supabase no dan este permiso solos; lo usa gymtrack_due_reminders.
grant select on public.profiles to service_role;

drop policy if exists "Solo lo propio" on public.push_subscriptions;
create policy "Solo lo propio" on public.push_subscriptions for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Dispositivos a los que toca avisar ahora. Si el servicio estuvo parado, se avisa
-- con hasta 30 minutos de retraso; más tarde ya no sirve.
-- Todo se compara como texto para que un perfil mal formado no provoque errores.
create or replace function public.gymtrack_due_reminders(at timestamptz default now())
returns table (endpoint text, local_day date)
language sql
stable
set search_path = ''
as $$
  select s.endpoint, (at at time zone s.timezone)::date
  from public.push_subscriptions s
  join public.profiles p on p.user_id = s.user_id and p.id = 'me' and not p.deleted
  cross join lateral (select at at time zone s.timezone as local_now) l
  where p.data -> 'reminder' -> 'days' @> to_jsonb(extract(isodow from l.local_now)::int)
    and p.data -> 'reminder' ->> 'time' <= to_char(l.local_now, 'HH24:MI')
    and p.data -> 'reminder' ->> 'time' > case
      when l.local_now::time < '00:30' then ''
      else to_char(l.local_now - interval '30 minutes', 'HH24:MI')
    end
    and s.last_sent_on is distinct from l.local_now::date
$$;

-- Los marca como avisados y los devuelve, en un solo paso: dos ejecuciones no repiten aviso.
create or replace function public.gymtrack_claim_reminders(at timestamptz default now())
returns setof text
language sql
set search_path = ''
as $$
  update public.push_subscriptions s
  set last_sent_on = d.local_day
  from public.gymtrack_due_reminders(at) d
  where s.endpoint = d.endpoint and s.last_sent_on is distinct from d.local_day
  returning s.endpoint
$$;

-- Claves de los avisos, en una sola fila. Nadie las escribe: cron_secret se genera aquí y
-- las otras dos las crea la función la primera vez. Solo las leen la función y la tarea.
create table if not exists public.gymtrack_push_config (
  id boolean primary key default true check (id),
  cron_secret text not null default gen_random_uuid()::text || gen_random_uuid()::text,
  private_key jsonb,
  public_key text
);
alter table public.gymtrack_push_config enable row level security;
revoke all on public.gymtrack_push_config from anon, authenticated;
grant select, update on public.gymtrack_push_config to service_role;
insert into public.gymtrack_push_config default values on conflict do nothing;

-- Lo único que ve la app: la clave pública, que el navegador pide para activar los avisos.
create or replace function public.gymtrack_push_key()
returns text
language sql
stable
security definer
set search_path = ''
as $$ select public_key from public.gymtrack_push_config $$;
revoke all on function public.gymtrack_push_key() from public, anon;
grant execute on function public.gymtrack_push_key() to authenticated;

revoke all on function public.gymtrack_due_reminders(timestamptz) from public, anon, authenticated;
revoke all on function public.gymtrack_claim_reminders(timestamptz) from public, anon, authenticated;
grant execute on function public.gymtrack_due_reminders(timestamptz) to service_role;
grant execute on function public.gymtrack_claim_reminders(timestamptz) to service_role;
