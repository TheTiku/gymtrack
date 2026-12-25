# Publicar en GitHub Pages

Con una cuenta gratuita de GitHub el repositorio tiene que ser público: cualquiera podrá ver el código,
pero no tus datos ni tus claves (`.env.local` no se sube).

## 1. Subir el proyecto
1. Crea en https://github.com/new un repositorio vacío, sin README ni licencia.
2. En la carpeta del proyecto, cambiando la dirección por la tuya:

```
git init -b main
git add .
git commit -m "GymTrack"
git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
```

## 2. Preparar el repositorio (antes del primer envío)
1. **Settings > Pages > Source**: elige **GitHub Actions**.
2. **Settings > Secrets and variables > Actions > Variables** (no *Secrets*): crea `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY` con los valores de tu `.env.local`.
   Sin estas variables la app se publica igual, pero solo guarda los datos en cada dispositivo.

## 3. Publicar
```
git push -u origin main
```
En la pestaña **Actions** verás el progreso. La app queda en `https://TU-USUARIO.github.io/TU-REPOSITORIO/`.
A partir de ahí, cada envío a `main` pasa los tests y publica solo si van bien.

## 4. Avisar a Supabase
Añade esa dirección, con la barra final, en **Authentication > URL Configuration** (*Site URL* y *Redirect URLs*).
Sin esto no funcionan los enlaces de los correos.

## Versiones nuevas
Los móviles que ya tengan la app la descargan en segundo plano. Al entrar, una pantalla completa pide actualizar; si
llega con la app en uso o en mitad de un entreno, solo sale un aviso abajo. Se aplica al tocar **Actualizar** o al
cerrar la app del todo y volver a abrirla.
