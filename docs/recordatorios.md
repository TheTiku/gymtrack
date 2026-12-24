# Recordatorios de entreno (opcional)

Una tarea de la base de datos mira cada minuto si toca avisar a alguien y, solo entonces, llama a la función
`recordatorios`, que envía el aviso. Haz antes lo de [supabase.md](supabase.md).

Las claves se generan solas dentro de Supabase (tabla `gymtrack_push_config`): no hay que copiar ninguna.
Si borras esa tabla, cada dispositivo tendrá que volver a activar los avisos.

## 1. Tablas
En **SQL Editor**, ejecuta entero `supabase/reminders.sql`.

## 2. Publicar la función
En `supabase/functions/recordatorios/index.ts`, pon en `SUBJECT` la dirección de tu app. Después:
```
npx supabase login
npx supabase link --project-ref TU-PROYECTO
npx supabase functions deploy recordatorios
```
También se puede crear en **Edge Functions**, desde el navegador, con sus dos archivos. En ese caso, desactiva en sus
ajustes la comprobación de JWT (`supabase/config.toml` ya lo hace por la terminal): quien llama es la base de
datos, no un usuario, y la función comprueba su propia clave.

## 3. Programarla
Cambia `TU-PROYECTO` en `supabase/reminders-schedule.sql` y ejecútalo en **SQL Editor**. En un minuto se crean las claves.

## 4. Probar
En la app, **Perfil > Recordatorios de entreno**: elige hoy y una hora dentro de dos minutos, y activa.
Si no llega, mira **Edge Functions > recordatorios > Logs** y, en SQL Editor:

```sql
select * from cron.job_run_details order by start_time desc limit 5;
select status_code, content from net._http_response order by created desc limit 5;
```

- `401`: la comprobación de JWT sigue activada en la función.
- `500`: no se ejecutó `reminders.sql`.

En iPhone y iPad los avisos solo existen con la app instalada en la pantalla de inicio (iOS 16.4 o posterior).

Para apagarlos del todo: `select cron.unschedule('gymtrack-recordatorios');`
