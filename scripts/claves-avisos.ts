// Genera las claves de los recordatorios. Uso: npm run claves-avisos
import { randomBytes, webcrypto } from 'node:crypto'
import { publicKeyOf } from '../supabase/functions/recordatorios/webpush.ts'

const { privateKey } = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
const { kty, crv, x, y, d } = await webcrypto.subtle.exportKey('jwk', privateKey)

console.log(`Pública: va en .env.local y en las variables de GitHub.

VITE_VAPID_PUBLIC_KEY=${publicKeyOf({ x, y })}

Privadas: guárdalas solo como secretos de la función en Supabase.

VAPID_PRIVATE_KEY=${JSON.stringify({ kty, crv, x, y, d })}
CRON_SECRET=${randomBytes(32).toString('hex')}
`)
