# Configurar Supabase

## 1. Proyecto y tablas
1. Crea un proyecto en https://supabase.com/dashboard.
2. Abre **SQL Editor**, pega entero `supabase/schema.sql` y ejecútalo. Si el archivo cambia, vuelve a ejecutarlo **antes** de publicar la app: no borra datos.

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
«Confirm email» (Authentication > Sign In / Providers) está desactivado para poder entrar nada más crear la cuenta.
El envío de correo incluido en Supabase es muy limitado: sin un SMTP propio, el correo de recuperar la contraseña no llega
a quien no sea del proyecto. Con SMTP propio, vuelve a activar «Confirm email».
