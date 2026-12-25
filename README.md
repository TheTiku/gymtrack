# GymTrack

**[Abrir la app](https://thetiku.github.io/gymtrack/)**

Web app de entrenamiento, pensada para el móvil. React, TypeScript, Vite y Tailwind; datos en
IndexedDB (Dexie) sincronizados con Supabase.

## Desarrollo

```
npm install
npm run dev      # http://localhost:5173
npm test
npm run build    # comprueba tipos y genera dist/
```

La app pide crear una cuenta. Sin configurar Supabase se puede usar solo en el dispositivo; para activar las cuentas, copia
`.env.example` como `.env.local` y sigue [docs/supabase.md](docs/supabase.md).

Guías: [publicar en GitHub Pages](docs/publicar.md) y [recordatorios de entreno](docs/recordatorios.md).

`VITE_BASE_PATH` fija la ruta base del build (en GitHub Pages, `/nombre-del-repositorio/`).

## Organización

- `src/app`: arranque, rutas y navegación.
- `src/features`: una carpeta por área (auth, profile, home, workout, routines, progress, diet, reminders, backup...).
- `src/db`: base local y sincronización. `syncEngine.ts` no depende de Supabase y tiene tests.
- `src/ui`: componentes compartidos. `src/lib`: utilidades.
- `public/sw.js`: service worker. `build/serviceWorker.ts` le añade la lista de archivos en cada build.
- `supabase/reminders.sql` y `supabase/functions/recordatorios`: envío de recordatorios.
- `supabase/schema.sql`: tablas y políticas RLS. `tests/schema.test.ts` las ejecuta en un Postgres embebido.

## Sin conexión

El service worker guarda la app completa al instalarse y las ilustraciones en segundo plano. Solo actúa en el
build: para probarlo, `npm run build` y `npm run preview`. Una versión nueva espera a que el usuario la acepte.

## Cómo se sincroniza

Todo se guarda primero en local y se marca como pendiente. Al haber conexión se bajan los cambios
de la nube y se suben los pendientes. Si un mismo elemento se editó en dos dispositivos, gana la
edición más reciente. Al cerrar sesión se borran del dispositivo los datos de la cuenta.

## Licencias

Ilustraciones de ejercicios (`public/exercises`): [Everkinetic](https://github.com/everkinetic/data), de Greg Priday,
con licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es), optimizadas con SVGO.
Las que empiezan por `g` (ejercicios) o `s` (estiramientos) son propias y se generan con `node scripts/figuras.mjs`.
