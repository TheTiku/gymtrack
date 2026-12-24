# Recordatorios de entreno (opcional)

Una tarea de la base de datos mira cada minuto si toca avisar a alguien y, solo entonces, llama a la función
`recordatorios`, que envía el aviso. Haz antes lo de [supabase.md](supabase.md).

## 1. Tablas
En **SQL Editor**, ejecuta entero `supabase/reminders.sql`.

## 2. Claves
```
npm run claves-avisos
```
Guarda lo que sale: si más adelante cambias las claves, cada dispositivo tendrá que volver a activar los avisos.
- `VITE_VAPID_PUBLIC_KEY`: en `.env.local` y en las variables de GitHub.
- `VAPID_PRIVATE_KEY` y `CRON_SECRET`: solo en Supabase. **Nunca en `.env.local` ni en GitHub.**

## 3. Secretos de la función
En **Edge Functions > Secrets** crea:
- `VAPID_PRIVATE_KEY`: todo el texto entre llaves, incluidas las llaves.
- `CRON_SECRET`: el texto generado.
- `VAPID_SUBJECT`: `mailto:` seguido de un correo tuyo. Lo reciben los servicios de avisos de Google, Apple y
  Mozilla, por si necesitan contactar contigo.

## 4. Publicar la función
```
npx supabase login
npx supabase link --project-ref TU-PROYECTO
npx supabase functions deploy recordatorios
```
`supabase/config.toml` desactiva la comprobación de usuario, porque quien llama es la base de datos: la función
comprueba `CRON_SECRET`.

## 5. Programarla
En **Database > Extensions** activa `pg_cron` y `pg_net`. Después, en **SQL Editor**, cambia los dos valores de
las primeras líneas y ejecuta:

```sql
select vault.create_secret('https://TU-PROYECTO.supabase.co', 'gymtrack_url');
select vault.create_secret('TU-CRON_SECRET', 'gymtrack_cron_secret');

select cron.schedule('gymtrack-recordatorios', '* * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'gymtrack_url')
      || '/functions/v1/recordatorios',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'gymtrack_cron_secret')
    ),
    body := '{}'::jsonb
  )
  where exists (select 1 from public.gymtrack_due_reminders())
$$);
```

## 6. Probar
En la app, **Perfil > Recordatorios de entreno**: elige hoy y una hora dentro de dos minutos, y activa.
Si no llega, mira **Edge Functions > recordatorios > Logs** y, en SQL Editor:

```sql
select * from cron.job_run_details order by start_time desc limit 5;
select status_code, content from net._http_response order by created desc limit 5;
```

- `401`: el `CRON_SECRET` de la función y el del paso 5 no coinciden.
- `500`: falta un secreto del paso 3 o no se ejecutó `reminders.sql`.

En iPhone y iPad los avisos solo existen con la app instalada en la pantalla de inicio (iOS 16.4 o posterior).

Para apagarlos del todo: `select cron.unschedule('gymtrack-recordatorios');`
