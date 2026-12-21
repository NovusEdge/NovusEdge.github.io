import { createPrivateKey, sign } from 'node:crypto'

const b64url = (data) => Buffer.from(data).toString('base64url')
// Apple rejects a token that lives more than 24 hours.
const TOKEN_TTL_S = 12 * 3600

export function publicKeyFromJwk(jwk) {
  return b64url(Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]))
}

export function vapidJwt(jwk, audience, nowMs = Date.now()) {
  const header = b64url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))
  const claims = b64url(JSON.stringify({ aud: audience, exp: Math.floor(nowMs / 1000) + TOKEN_TTL_S, sub: 'https://khimani.dev' }))
  const data = `${header}.${claims}`
  // JWS wants raw r||s; Node's default DER signature is refused by every push service.
  const signature = sign('sha256', Buffer.from(data), { key: createPrivateKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' })
  return `${data}.${b64url(signature)}`
}

// Same string as the feed's <guid> in postbuild.mjs.
export const guidFor = (slug) => `https://khimani.dev/blog/${slug}`

// The feed is ordered by frontmatter date, so "newest item" misses backdated posts;
// diffing the set of guids catches them, and a guid is never announced twice.
export function chooseAnnouncement(posts, state) {
  if (!state) return { next: { announced: posts.map((p) => guidFor(p.slug)), current: null }, announce: null }
  const known = new Set(state.announced)
  const fresh = posts.filter((p) => !known.has(guidFor(p.slug)))
  if (fresh.length === 0) return { next: null, announce: null }
  const newest = [...fresh].sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0]
  // `description` is the notification body: a post's `notif` line, else its description.
  const announce = { slug: newest.slug, title: newest.title, description: newest.notif || newest.description }
  return { next: { announced: [...state.announced, ...fresh.map((p) => guidFor(p.slug))], current: announce }, announce }
}
