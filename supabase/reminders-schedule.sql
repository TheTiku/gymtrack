-- GymTrack: programa los recordatorios. Ejecútalo después de reminders.sql y de publicar la función.
-- Cambia TU-PROYECTO. Se puede repetir: sustituye a la programación anterior.
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Cada minuto, pero solo llama a la función si toca avisar a alguien o aún faltan las claves.
select cron.schedule('gymtrack-recordatorios', '* * * * *', $$
  select net.http_post(
    url := 'https://TU-PROYECTO.supabase.co/functions/v1/recordatorios',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', c.cron_secret),
    body := '{}'::jsonb
  )
  from public.gymtrack_push_config c
  where c.private_key is null or exists (select 1 from public.gymtrack_due_reminders())
$$);
