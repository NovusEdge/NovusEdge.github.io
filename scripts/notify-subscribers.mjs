// Runs in .github/workflows/notify.yml after a successful Pages deploy.
import { readFileSync } from 'node:fs'
import { frontmatter, publishedSlugs } from './drafts.mjs'
import { isPushEndpoint } from '../workers/reactions/src/push-endpoint.ts'
import { chooseAnnouncement, publicKeyFromJwk, vapidJwt } from './notify-lib.mjs'

const API = process.env.NOTIFY_API ?? 'https://api.khimani.dev'
const BATCH = 50
const PRUNE_BATCH = 100

const token = process.env.NOTIFY_TOKEN
const jwk = process.env.VAPID_PRIVATE_KEY ? JSON.parse(process.env.VAPID_PRIVATE_KEY) : null
if (!token || !jwk) throw new Error('notify: NOTIFY_TOKEN and VAPID_PRIVATE_KEY must be set')

async function api(path, init = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  })
  if (!res.ok) throw new Error(`notify: ${init.method ?? 'GET'} ${path} answered ${res.status}`)
  return res.status === 204 ? null : res.json()
}

const posts = publishedSlugs().map((slug) => ({ slug, ...frontmatter(readFileSync(`src/content/blog/${slug}.md`, 'utf8')) }))
const { state } = await api('/push/state')
const { next, announce } = chooseAnnouncement(posts, state)
if (!next) {
  console.log('notify: no new post')
  process.exit(0)
}
// Stored before the first push: a run that dies halfway misses some readers, but none get the post twice.
await api('/push/state', { method: 'PUT', body: JSON.stringify(next) })
if (!announce) {
  console.log(`notify: first run, recorded ${next.announced.length} posts`)
  process.exit(0)
}
if (!posts.find((p) => p.slug === announce.slug).notif) console.log(`notify: ${announce.slug} has no notif line, sending its description`)

const publicKey = publicKeyFromJwk(jwk)
const authByOrigin = new Map()
function authFor(endpoint) {
  const origin = new URL(endpoint).origin
  if (!authByOrigin.has(origin)) authByOrigin.set(origin, `vapid t=${vapidJwt(jwk, origin)}, k=${publicKey}`)
  return authByOrigin.get(origin)
}

async function send(endpoint) {
  if (!isPushEndpoint(endpoint)) return 'refused'
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: authFor(endpoint), TTL: '86400', Urgency: 'normal', Topic: 'new-post' },
      // A string body would make Node add a Content-Type header.
      body: new Uint8Array(0),
      // A redirect would carry the POST past the isPushEndpoint host check.
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    })
    return res.status
  } catch {
    return 'error'
  }
}

let after = 0
let sent = 0
let forbidden = 0
let answered = 0
const gone = []
for (;;) {
  const { subscribers } = await api(`/push/subscribers?after=${after}`)
  if (subscribers.length === 0) break
  for (let i = 0; i < subscribers.length; i += BATCH) {
    const batch = subscribers.slice(i, i + BATCH)
    const statuses = await Promise.all(batch.map((s) => send(s.endpoint)))
    statuses.forEach((status, j) => {
      sent++
      if (typeof status === 'number') answered++
      if (status === 404 || status === 410) gone.push(batch[j].endpoint)
      if (status === 403) forbidden++
    })
  }
  after = subscribers.at(-1).id
}
for (let i = 0; i < gone.length; i += PRUNE_BATCH) {
  await api('/push/prune', { method: 'POST', body: JSON.stringify({ endpoints: gone.slice(i, i + PRUNE_BATCH) }) })
}
console.log(`notify: announced ${announce.slug} to ${sent} browsers, pruned ${gone.length}, ${forbidden} refused with 403`)
// 403 means our VAPID key or token is wrong, not that the reader left. Timeouts and
// refused endpoints say nothing about the key, so they stay out of the ratio.
if (answered > 0 && forbidden * 2 > answered) {
  console.error('notify: most pushes were refused with 403, check VAPID_PRIVATE_KEY against the public key in src/lib/notify.ts')
  process.exit(1)
}
