// Envío de avisos Web Push sin contenido. Al no llevar texto no hay nada que cifrar:
// basta con identificarse ante el servicio de avisos (VAPID, RFC 8292).

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
const encode = (value: unknown) => base64url(new TextEncoder().encode(JSON.stringify(value)))

/** Clave pública en el formato que pide el navegador: 0x04, x, y. */
export function publicKeyOf({ x, y }: JsonWebKey): string {
  const bytes = (part = '') => Uint8Array.from(atob(part.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
  return base64url(new Uint8Array([4, ...bytes(x), ...bytes(y)]))
}

/** Claves nuevas, tal como se guardan en gymtrack_push_config. */
export async function createKeys() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
  const { kty, crv, x, y, d } = await crypto.subtle.exportKey('jwk', pair.privateKey)
  return { private_key: { kty, crv, x, y, d }, public_key: publicKeyOf({ x, y }) }
}

/**
 * Los usuarios registran la dirección a la que se envía: solo se admiten los servicios
 * de los navegadores, para que nadie use el servidor para llamar a otros sitios.
 */
export function isPushService(endpoint: string): boolean {
  let url: URL
  try {
    url = new URL(endpoint)
  } catch {
    return false
  }
  return (
    url.protocol === 'https:' &&
    url.port === '' &&
    /^(fcm\.googleapis\.com|(.+\.)?push\.apple\.com|(.+\.)?push\.services\.mozilla\.com|(.+\.)?notify\.windows\.com)$/.test(url.hostname)
  )
}

export async function vapidHeader(endpoint: string, privateKey: JsonWebKey, subject: string, now = Date.now()) {
  const key = await crypto.subtle.importKey('jwk', privateKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const claims = { aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject }
  const unsigned = `${encode({ typ: 'JWT', alg: 'ES256' })}.${encode(claims)}`
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(unsigned))
  return `vapid t=${unsigned}.${base64url(new Uint8Array(signature))}, k=${publicKeyOf(privateKey)}`
}

/** Devuelve el estado HTTP. 404 y 410 significan que ese dispositivo ya no recibe avisos. */
export async function sendPush(endpoint: string, privateKey: JsonWebKey, subject: string): Promise<number> {
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    headers: {
      Authorization: await vapidHeader(endpoint, privateKey, subject),
      TTL: '3600', // pasada una hora ya no interesa
      Urgency: 'high',
      'Content-Length': '0',
    },
  })
  await response.body?.cancel()
  return response.status
}
