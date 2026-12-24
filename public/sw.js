// Service worker: deja la app disponible sin conexión y muestra los avisos.
// build/serviceWorker.ts sustituye la línea siguiente por la lista de archivos de cada versión.
// En desarrollo se queda en null y no se guarda nada en caché.
const BUILD = null

const scope = self.registration.scope
// El nombre lleva la dirección de la app porque en github.io todos los repositorios comparten cachés.
const APP_CACHE = `${scope}|app|${BUILD?.version}`
const IMAGE_CACHE = `${scope}|imagenes|${BUILD?.imagesVersion}`

self.addEventListener('install', (event) => {
  if (!BUILD) return
  // Todo o nada: si falla un archivo, sigue en uso la versión anterior completa.
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) =>
      // Sin la caché HTTP, que podría devolver un archivo de otra versión.
      cache.addAll(BUILD.files.map((file) => new Request(scope + file, { cache: 'reload' }))),
    ),
  )
})

self.addEventListener('activate', (event) => {
  const clean = async () => {
    for (const name of await caches.keys())
      if (name.startsWith(`${scope}|`) && name !== APP_CACHE && name !== IMAGE_CACHE) await caches.delete(name)
    await self.clients.claim()
  }
  event.waitUntil(clean())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (!BUILD || request.method !== 'GET' || !request.url.startsWith(scope)) return
  // Las rutas van detrás de #, así que cualquier página es index.html.
  if (request.mode === 'navigate') event.respondWith(fromCache(APP_CACHE, scope + 'index.html', request))
  else if (request.url.startsWith(scope + 'exercises/')) event.respondWith(image(request))
  else event.respondWith(fromCache(APP_CACHE, request, request))
})

async function fromCache(cacheName, key, request) {
  const cached = await (await caches.open(cacheName)).match(key, { ignoreVary: true })
  return cached ?? fetch(request)
}

async function image(request) {
  const cache = await caches.open(IMAGE_CACHE)
  const cached = await cache.match(request, { ignoreVary: true })
  if (cached) return cached
  const response = await fetch(request)
  // Si no queda espacio, la imagen se ve igual.
  if (response.ok) await cache.put(request, response.clone()).catch(() => {})
  return response
}

self.addEventListener('message', (event) => {
  if (event.data === 'actualizar') void self.skipWaiting()
  if (event.data === 'guardar-imagenes' && BUILD) event.waitUntil(saveImages().catch(() => {}))
})

/** Descarga las ilustraciones que falten, pocas a la vez para no estorbar a la app. */
async function saveImages() {
  const cache = await caches.open(IMAGE_CACHE)
  const saved = new Set((await cache.keys()).map((r) => r.url))
  const missing = BUILD.images.map((file) => scope + file).filter((url) => !saved.has(url))
  for (let i = 0; i < missing.length; i += 6) await cache.addAll(missing.slice(i, i + 6))
}

// Los recordatorios llegan sin contenido: el texto se pone aquí y nada personal pasa por terceros.
self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('Hoy toca entrenar', {
      body: 'Abre GymTrack y empieza tu sesión.',
      tag: 'recordatorio',
      lang: 'es',
      icon: 'icons/icon-192.png',
      badge: 'icons/badge-96.png',
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => clients.find((c) => c.url.startsWith(scope)))
      .then((client) => (client ? client.focus() : self.clients.openWindow(scope))),
  )
})
