// One-off. The private key goes into the VAPID_PRIVATE_KEY GitHub secret; the public key into src/lib/notify.ts and public/sw.js.
import { generateKeyPairSync } from 'node:crypto'
import { publicKeyFromJwk } from './notify-lib.mjs'

const jwk = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' })
console.log(`VAPID_PRIVATE_KEY=${JSON.stringify(jwk)}`)
console.log(`VAPID_PUBLIC_KEY=${publicKeyFromJwk(jwk)}`)
