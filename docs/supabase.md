# Configurar Supabase

## 1. Proyecto y tablas
1. Crea un proyecto en https://supabase.com/dashboard.
2. Abre **SQL Editor**, pega entero `supabase/schema.sql` y ejecútalo.

## 2. Claves
1. Copia `.env.example` como `.env.local`.
2. En la configuración de API del proyecto, copia la URL y la clave pública (`anon` o *publishable*).
3. Reinicia `npm run dev`.

La clave pública acaba dentro de la web publicada: es lo previsto, y los datos los protege RLS.
**No uses nunca la clave `service_role` o *secret***: se salta RLS.

## 3. Direcciones permitidas
En **Authentication > URL Configuration**:
- **Site URL**: la dirección final de la app (de momento, `http://localhost:5173/`).
- **Redirect URLs**: añade `http://localhost:5173/` y, cuando publiques, `https://TU-USUARIO.github.io/TU-REPOSITORIO/`.

## 4. Contraseñas
En la configuración del proveedor Email, pon la longitud mínima en 8 (la app ya la exige).
El envío de correo incluido en Supabase es muy limitado; para abrir la app a más gente, configura un SMTP propio.

## 5. Google
1. En https://console.cloud.google.com crea un proyecto y configura la pantalla de consentimiento.
2. Crea un **ID de cliente de OAuth** de tipo *Aplicación web*.
3. Como URI de redirección autorizado, pon la que muestra Supabase en **Authentication > Providers > Google**
   (`https://TU-PROYECTO.supabase.co/auth/v1/callback`).
4. Copia el ID y el secreto de cliente en esa misma pantalla de Supabase y activa el proveedor.
   El secreto va solo en Supabase, nunca en este proyecto.
