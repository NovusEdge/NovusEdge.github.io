# Post Notifications Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Readers subscribe to browser push notifications for new posts, asked by the stoat or a bubble over the corner wheel, and a GitHub Actions job announces each new post after deploy.

**Architecture:** The reactions Worker gains `/push` routes and two D1 tables. The site gets a service worker (`public/sw.js`), a web app manifest, a client module and hook, a pop-up component and a bell panel in the corner wheel. A separate `notify.yml` workflow runs `scripts/notify-subscribers.mjs`, which picks the new post from the checkout, stores it in the Worker as the current announcement and sends empty VAPID-signed pushes. The service worker reads the current announcement from the Worker.

**Tech Stack:** React 19 + Vite + Tailwind + framer-motion (site), Cloudflare Worker + D1 via the `cf` CLI, Node 26 built-ins only (`node:crypto`, `fetch`) for the sender, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-21-post-notifications-design.md`. Read it before any task.

## Global Constraints

- No new npm dependencies, in the site, the Worker or the scripts.
- Endpoint rule (one function, shared): `https:` only, no port, no userinfo, at most 1,024 characters, hostname `fcm.googleapis.com` or ending in `.push.services.mozilla.com`, `.notify.windows.com`, `.push.apple.com`. Suffix match with the leading dot, never `includes`.
- VAPID: `Authorization: vapid t=<jwt>, k=<public key>`; JWT header `{"typ":"JWT","alg":"ES256"}`; claims `aud` = endpoint origin, `exp` = now + 12 h, `sub` = `https://khimani.dev`; signature `dsaEncoding: 'ieee-p1363'`.
- Push request headers: `TTL: 86400`, `Urgency: normal`, `Topic: new-post`, empty body, no `Content-Encoding`.
- Prune on 404 and 410 only. Fail the job when more than half of the answers are 403.
- Pop-up: 3 s after a blog post opens; shown every time unless this browser has a push subscription; X closes it until the next post; subscribed and blocked states close after 2.5 s.
- `pushManager.subscribe()` is called synchronously inside the click handler, with no await before it.
- Every read of `navigator`, `window`, `Notification` or `caches` happens after hydration (`useHydrated()`) or in an effect. Prerender runs in Node.
- UI arrows are SVG icons, never `→` glyphs. No em dashes in copy.
- Commits use `git commit -s`, with no co-author or AI attribution lines.
- Every UI string goes into `src/i18n/locales/en.json`, then `pnpm i18n:translate` fills the other five locales and the lock file.

## Review Focus

1. A lookalike push host (`fcm.googleapis.com.evil.test`, `https://evil.test/?x=fcm.googleapis.com`) must be refused by both the Worker and the sender. Tests in Tasks 1 and 2.
2. Unpublishing and republishing a post, or publishing a backdated post, must announce each guid at most once and never announce an old post. Test in Task 2.
3. A push whose `/push/current` fetch fails or hangs must still show a notification. Covered by the service worker's single `show()` path in Task 3 and checked by hand in Task 6.
4. A reader on iPhone Safari outside the Home Screen, and an iPad reporting a Mac user agent, must get the Home Screen hint and no pop-up, and nothing may throw on missing `Notification`. Test in Task 3.
5. A failed `PUT` after subscribing must be retried on a later visit, so the server never silently loses a subscriber the bell shows as on. Test in Task 3.

## File Structure

| File | Task | Responsibility |
|---|---|---|
| `workers/reactions/migrations/0003_push.sql` | 1 | `push_subscribers`, `push_state` tables |
| `workers/reactions/src/push-endpoint.ts` | 1 | `isPushEndpoint()`, shared with the sender |
| `workers/reactions/src/index.ts` | 1 | `/push` routes, preflight header, `countAdd` limit |
| `workers/reactions/src/index.test.ts` | 1 | Worker tests |
| `scripts/drafts.mjs` | 2 | gains `frontmatter()` moved from postbuild |
| `scripts/postbuild.mjs` | 2 | imports `frontmatter()` |
| `scripts/notify-lib.mjs` | 2 | JWT, public key, announcement choice (pure) |
| `scripts/notify-lib.test.mjs` | 2 | tests for the above |
| `scripts/notify-subscribers.mjs` | 2 | the sender |
| `scripts/vapid-keygen.mjs` | 2 | one-off key generation |
| `.github/workflows/notify.yml` | 2 | runs the sender after a successful deploy |
| `public/sw.js` | 3 | push, notificationclick, pushsubscriptionchange |
| `public/manifest.webmanifest`, `public/android-chrome-*.png`, `index.html` | 3 | Home Screen app |
| `src/lib/notify.ts` | 3 | key constant, support detection, `shouldAsk`, API calls |
| `src/lib/notify.test.ts` | 3 | tests for the above |
| `src/lib/use-notify.ts` | 3 | React hook shared by pop-up and panel |
| `src/components/notify-ask.tsx` | 4 | the pop-up (stoat and wheel bubble) |
| `src/components/notify-panel.tsx` | 4 | the bell panel |
| `src/components/corner-menu.tsx`, `src/App.tsx` | 4 | bell item, panel, pop-up mount |
| `src/i18n/locales/*.json`, `src/i18n/translations.lock.json` | 4 | strings |
| `src/routes/lab/notify.tsx` | 4 | deleted, with its two App routes |
| `src/routes/privacy/index.tsx` | 5 | "Post notifications" section |

Tasks 1, 3 and 5 are independent. Task 2 imports `push-endpoint.ts` from Task 1. Task 4 needs Task 3. Task 6 needs all of them and the owner.

---

### Task 1: Worker `/push` routes

**Files:**
- Create: `workers/reactions/migrations/0003_push.sql`
- Create: `workers/reactions/src/push-endpoint.ts`
- Modify: `workers/reactions/src/index.ts`
- Test: `workers/reactions/src/index.test.ts`

**Interfaces:**
- Produces: `isPushEndpoint(value: unknown): value is string` in `push-endpoint.ts`.
- Produces HTTP: `PUT|DELETE /push/subscribers` body `{ endpoint }` → 204; `GET /push/current` → 200 `{ slug, title, description }` or 404; `GET /push/subscribers?after=<id>` → 200 `{ subscribers: { id: number; endpoint: string }[] }` (up to 1,000, ascending id); `POST /push/prune` body `{ endpoints: string[] }` (up to 100) → 200 `{ deleted: number }`; `GET /push/state` → 200 `{ state: { announced: string[]; current: Post | null } | null }`; `PUT /push/state` body that state → 204. Sender routes need `Authorization: Bearer <NOTIFY_TOKEN>`, else 401.

- [ ] **Step 1: Write the migration**

`workers/reactions/migrations/0003_push.sql`:

```sql
CREATE TABLE push_subscribers (id INTEGER PRIMARY KEY, endpoint TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);
CREATE TABLE push_state (key TEXT PRIMARY KEY, value TEXT NOT NULL);
```

- [ ] **Step 2: Write the failing tests**

In `index.test.ts`, add `'0003_push.sql'` to the `SCHEMA` list, add `NOTIFY_TOKEN: 'secret-token'` to the `env` built in `beforeEach`, change the preflight assertion to `expect(res.headers.get('Access-Control-Allow-Headers')).toBe('X-Reader, Content-Type')`, and append:

```ts
const FCM = 'https://fcm.googleapis.com/fcm/send/abc123'

function push(method: string, path: string, opts: { body?: unknown; origin?: string | null; ip?: string; token?: string } = {}) {
  const headers = new Headers({ 'CF-Connecting-IP': opts.ip ?? '203.0.113.7', 'Content-Type': 'application/json' })
  if (opts.origin !== null) headers.set('Origin', opts.origin ?? ORIGIN)
  if (opts.token) headers.set('Authorization', `Bearer ${opts.token}`)
  const init: RequestInit = { method, headers }
  if (opts.body !== undefined) init.body = JSON.stringify(opts.body)
  return worker.fetch(new Request(`https://api.khimani.dev${path}`, init), env)
}
const endpoints = () => raw.prepare('SELECT endpoint FROM push_subscribers ORDER BY id').all().map((r) => (r as { endpoint: string }).endpoint)

describe('isPushEndpoint', () => {
  it.each([
    'https://fcm.googleapis.com/fcm/send/x',
    'https://updates.push.services.mozilla.com/wpush/v2/x',
    'https://wns2-par02p.notify.windows.com/w/?token=x',
    'https://web.push.apple.com/QGx',
    'https://api.push.apple.com/x',
  ])('accepts %s', async (url) => {
    const { isPushEndpoint } = await import('./push-endpoint')
    expect(isPushEndpoint(url)).toBe(true)
  })
  it.each([
    'http://fcm.googleapis.com/x',
    'https://fcm.googleapis.com:8443/x',
    'https://user:pw@fcm.googleapis.com/x',
    'https://fcm.googleapis.com.evil.test/x',
    'https://evil.test/?x=fcm.googleapis.com',
    'https://evilpush.apple.com/x',
    `https://fcm.googleapis.com/${'a'.repeat(1100)}`,
    'not a url',
    42,
  ])('rejects %s', async (url) => {
    const { isPushEndpoint } = await import('./push-endpoint')
    expect(isPushEndpoint(url)).toBe(false)
  })
})

describe('push subscribers from the site', () => {
  it('stores an endpoint once, however often it is sent', async () => {
    expect((await push('PUT', '/push/subscribers', { body: { endpoint: FCM } })).status).toBe(204)
    expect((await push('PUT', '/push/subscribers', { body: { endpoint: FCM } })).status).toBe(204)
    expect(endpoints()).toEqual([FCM])
  })
  it('deletes an endpoint', async () => {
    await push('PUT', '/push/subscribers', { body: { endpoint: FCM } })
    expect((await push('DELETE', '/push/subscribers', { body: { endpoint: FCM } })).status).toBe(204)
    expect(endpoints()).toEqual([])
  })
  it('refuses a missing or foreign Origin', async () => {
    expect((await push('PUT', '/push/subscribers', { body: { endpoint: FCM }, origin: null })).status).toBe(403)
    expect((await push('PUT', '/push/subscribers', { body: { endpoint: FCM }, origin: 'https://evil.test' })).status).toBe(403)
    expect(endpoints()).toEqual([])
  })
  it('refuses an endpoint outside the push services', async () => {
    expect((await push('PUT', '/push/subscribers', { body: { endpoint: 'https://fcm.googleapis.com.evil.test/x' } })).status).toBe(400)
    expect((await push('PUT', '/push/subscribers', { body: 'nope' })).status).toBe(400)
  })
  it('limits writes to 10 per IP per day', async () => {
    for (let i = 0; i < 10; i++) {
      expect((await push('PUT', '/push/subscribers', { body: { endpoint: `${FCM}${i}` } })).status).toBe(204)
    }
    expect((await push('PUT', '/push/subscribers', { body: { endpoint: `${FCM}x` } })).status).toBe(429)
    expect((await push('PUT', '/push/subscribers', { body: { endpoint: `${FCM}y` }, ip: '198.51.100.1' })).status).toBe(204)
  })
})

describe('push routes for the sender', () => {
  it.each([
    ['GET', '/push/subscribers'],
    ['POST', '/push/prune'],
    ['GET', '/push/state'],
    ['PUT', '/push/state'],
  ])('refuses %s %s without the token', async (method, path) => {
    expect((await push(method, path, { body: {}, token: 'wrong-token!' })).status).toBe(401)
    expect((await push(method, path, { body: {} })).status).toBe(401)
  })
  it('pages subscribers in id order', async () => {
    const insert = raw.prepare('INSERT INTO push_subscribers (endpoint, created_at) VALUES (?, 0)')
    for (let i = 0; i < 1001; i++) insert.run(`${FCM}${i}`)
    const first = (await (await push('GET', '/push/subscribers', { token: 'secret-token' })).json()) as { subscribers: { id: number; endpoint: string }[] }
    expect(first.subscribers).toHaveLength(1000)
    expect(first.subscribers[0].endpoint).toBe(`${FCM}0`)
    const last = first.subscribers.at(-1)!.id
    const second = (await (await push('GET', `/push/subscribers?after=${last}`, { token: 'secret-token' })).json()) as { subscribers: { endpoint: string }[] }
    expect(second.subscribers.map((s) => s.endpoint)).toEqual([`${FCM}1000`])
  })
  it('prunes the endpoints it is given', async () => {
    raw.prepare('INSERT INTO push_subscribers (endpoint, created_at) VALUES (?, 0), (?, 0)').run(`${FCM}a`, `${FCM}b`)
    const res = await push('POST', '/push/prune', { body: { endpoints: [`${FCM}a`] }, token: 'secret-token' })
    expect(await res.json()).toEqual({ deleted: 1 })
    expect(endpoints()).toEqual([`${FCM}b`])
  })
  it('stores state and serves the current post publicly', async () => {
    expect(await (await push('GET', '/push/state', { token: 'secret-token' })).json()).toEqual({ state: null })
    expect((await push('GET', '/push/current')).status).toBe(404)
    const state = { announced: ['https://khimani.dev/blog/a'], current: { slug: 'a', title: 'A', description: 'About A' } }
    expect((await push('PUT', '/push/state', { body: state, token: 'secret-token' })).status).toBe(204)
    expect(await (await push('GET', '/push/state', { token: 'secret-token' })).json()).toEqual({ state })
    const current = await push('GET', '/push/current')
    expect(current.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN)
    expect(await current.json()).toEqual({ slug: 'a', title: 'A', description: 'About A' })
  })
  it('rejects a malformed state', async () => {
    expect((await push('PUT', '/push/state', { body: { announced: 'x' }, token: 'secret-token' })).status).toBe(400)
  })
})
```

- [ ] **Step 3: Run the tests to see them fail**

Run: `npx vitest run workers/reactions/src/index.test.ts`
Expected: FAIL. `push-endpoint` cannot be resolved and the push routes return 404.

- [ ] **Step 4: Write `push-endpoint.ts`**

```ts
// The sender (scripts/notify-subscribers.mjs) imports this file too, so a row that
// reached D1 some other way still can't point the CI runner at an arbitrary host.
const HOSTS = ['fcm.googleapis.com']
// Apple asks servers to allow every subdomain of push.apple.com.
const SUFFIXES = ['.push.services.mozilla.com', '.notify.windows.com', '.push.apple.com']
const MAX_LENGTH = 1024

export function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > MAX_LENGTH) return false
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:' || url.port || url.username || url.password) return false
  return HOSTS.includes(url.hostname) || SUFFIXES.some((suffix) => url.hostname.endsWith(suffix))
}
```

- [ ] **Step 5: Add the routes to `index.ts`**

1. Add `NOTIFY_TOKEN?: string` to `Env`, with the comment `// Bearer token for the sender routes, a Worker secret. Unset means they all refuse.`
2. `import { isPushEndpoint } from './push-endpoint'`.
3. Give `countAdd` a final parameter `limit = DAILY_ADDS` and bind `limit` where it binds `DAILY_ADDS` today.
4. In the OPTIONS branch, set `'Access-Control-Allow-Headers': 'X-Reader, Content-Type'`.
5. Directly after `const parts = ...` in `handle()`, add `if (parts[0] === 'push') return handlePush(request, env, parts.slice(1).join('/'), reply)`.
6. Add above `handle()`:

```ts
const PUSH_DAILY_WRITES = 10
const SUBSCRIBER_PAGE = 1000
const PRUNE_BATCH = 100

type Post = { slug: string; title: string; description: string }
type PushState = { announced: string[]; current: Post | null }

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return null
  }
}

// Constant-time, so the token can't be recovered one character at a time.
function sameSecret(given: string, expected: string) {
  if (given.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i)
  return diff === 0
}

function isPost(value: unknown): value is Post {
  const p = value as Post
  return !!p && typeof p.slug === 'string' && typeof p.title === 'string' && typeof p.description === 'string'
}

function isPushState(value: unknown): value is PushState {
  const s = value as PushState
  return !!s && Array.isArray(s.announced) && s.announced.every((g) => typeof g === 'string') && (s.current === null || isPost(s.current))
}

async function readState(db: Db): Promise<PushState | null> {
  const row = await db.prepare("SELECT value FROM push_state WHERE key = 'state'").first<{ value: string }>()
  return row ? (JSON.parse(row.value) as PushState) : null
}

async function handlePush(request: Request, env: Env, route: string, reply: (status: number, body?: unknown) => Response): Promise<Response> {
  const { method } = request

  if (route === 'current' && method === 'GET') {
    const current = (await readState(env.DB))?.current
    return current ? reply(200, current) : reply(404, { error: 'not found' })
  }

  if (route === 'subscribers' && (method === 'PUT' || method === 'DELETE')) {
    const origin = request.headers.get('Origin')
    const allowed = env.ALLOWED_ORIGIN.split(',').map((o) => o.trim())
    if (!origin || !allowed.includes(origin)) return reply(403, { error: 'forbidden' })
    const endpoint = ((await readJson(request)) as { endpoint?: unknown } | null)?.endpoint
    if (!isPushEndpoint(endpoint)) return reply(400, { error: 'bad endpoint' })
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM push_subscribers WHERE endpoint = ?').bind(endpoint).run()
      return reply(204)
    }
    if (!(await countAdd(env.DB, request.headers.get('CF-Connecting-IP'), '_push', 'write', PUSH_DAILY_WRITES))) {
      return reply(429, { error: 'too many requests' })
    }
    await env.DB.prepare('INSERT OR IGNORE INTO push_subscribers (endpoint, created_at) VALUES (?, ?)').bind(endpoint, Date.now()).run()
    return reply(204)
  }

  const token = request.headers.get('Authorization') ?? ''
  if (!env.NOTIFY_TOKEN || !sameSecret(token, `Bearer ${env.NOTIFY_TOKEN}`)) return reply(401, { error: 'unauthorized' })

  if (route === 'subscribers' && method === 'GET') {
    const after = Number(new URL(request.url).searchParams.get('after') ?? 0) || 0
    const { results } = await env.DB.prepare('SELECT id, endpoint FROM push_subscribers WHERE id > ? ORDER BY id LIMIT ?')
      .bind(after, SUBSCRIBER_PAGE)
      .all<{ id: number; endpoint: string }>()
    return reply(200, { subscribers: results })
  }

  if (route === 'prune' && method === 'POST') {
    const list = ((await readJson(request)) as { endpoints?: unknown } | null)?.endpoints
    if (!Array.isArray(list) || list.length > PRUNE_BATCH || !list.every((e) => typeof e === 'string')) return reply(400, { error: 'bad endpoints' })
    if (list.length === 0) return reply(200, { deleted: 0 })
    const before = await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subscribers').first<{ n: number }>()
    await env.DB.prepare(`DELETE FROM push_subscribers WHERE endpoint IN (${list.map(() => '?').join(', ')})`).bind(...list).run()
    const after = await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subscribers').first<{ n: number }>()
    return reply(200, { deleted: before!.n - after!.n })
  }

  if (route === 'state' && method === 'GET') return reply(200, { state: await readState(env.DB) })

  if (route === 'state' && method === 'PUT') {
    const state = await readJson(request)
    if (!isPushState(state)) return reply(400, { error: 'bad state' })
    await env.DB.prepare("INSERT INTO push_state (key, value) VALUES ('state', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value")
      .bind(JSON.stringify(state))
      .run()
    return reply(204)
  }

  return reply(404, { error: 'not found' })
}
```

- [ ] **Step 6: Run the Worker tests and typecheck**

Run: `npx vitest run workers/reactions/src/index.test.ts && (cd workers/reactions && npx tsc --noEmit)`
Expected: all tests PASS, no type errors.

- [ ] **Step 7: Commit**

```bash
git add workers/reactions/migrations/0003_push.sql workers/reactions/src/push-endpoint.ts workers/reactions/src/index.ts workers/reactions/src/index.test.ts
git commit -s -m "Worker: /push routes for post notification subscribers and announcement state"
```

---

### Task 2: Sender, key generation and workflow

**Files:**
- Modify: `scripts/drafts.mjs` (add `frontmatter`), `scripts/postbuild.mjs` (use it)
- Create: `scripts/notify-lib.mjs`, `scripts/notify-lib.test.mjs`, `scripts/notify-subscribers.mjs`, `scripts/vapid-keygen.mjs`, `.github/workflows/notify.yml`

**Interfaces:**
- Consumes: `isPushEndpoint` from `workers/reactions/src/push-endpoint.ts` (Node 26 strips the types on import); the Task 1 HTTP routes.
- Produces: `frontmatter(raw: string): Record<string, string>` in `drafts.mjs`; `vapidJwt(jwk, audience, nowMs?) → string`, `publicKeyFromJwk(jwk) → string` (base64url, 65 bytes), `guidFor(slug) → string`, `chooseAnnouncement(posts, state) → { next: PushState | null, announce: Post | null }` in `notify-lib.mjs`. The printed public key is pasted into Task 3's `VAPID_PUBLIC_KEY`.

- [ ] **Step 1: Move the frontmatter parser**

Cut `fm()` (with its `ponytail:` comment) out of `scripts/postbuild.mjs` and add it to `scripts/drafts.mjs` as:

```js
// ponytail: 15-line frontmatter re-parse, because the site's TS parser isn't importable from plain .mjs scripts
export function frontmatter(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)
  const data = {}
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')
  }
  return data
}
```

In `postbuild.mjs`, import `frontmatter` from `./drafts.mjs` and replace `fm(` with `frontmatter(`.

- [ ] **Step 2: Write the failing tests**

`scripts/notify-lib.test.mjs`:

```js
import { generateKeyPairSync, verify } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { chooseAnnouncement, guidFor, publicKeyFromJwk, vapidJwt } from './notify-lib.mjs'

const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
const jwk = privateKey.export({ format: 'jwk' })
const part = (s) => JSON.parse(Buffer.from(s, 'base64url').toString())

describe('vapidJwt', () => {
  it('signs ES256 claims as a raw 64-byte signature', () => {
    const [h, c, s] = vapidJwt(jwk, 'https://fcm.googleapis.com', 0).split('.')
    expect(part(h)).toEqual({ typ: 'JWT', alg: 'ES256' })
    expect(part(c)).toEqual({ aud: 'https://fcm.googleapis.com', exp: 12 * 3600, sub: 'https://khimani.dev' })
    const sig = Buffer.from(s, 'base64url')
    expect(sig).toHaveLength(64)
    expect(verify('sha256', Buffer.from(`${h}.${c}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, sig)).toBe(true)
  })
})

describe('publicKeyFromJwk', () => {
  it('is the 65-byte uncompressed point', () => {
    const raw = Buffer.from(publicKeyFromJwk(jwk), 'base64url')
    expect(raw).toHaveLength(65)
    expect(raw[0]).toBe(4)
    expect(raw.subarray(1, 33).toString('base64url')).toBe(jwk.x)
  })
})

const post = (slug, date) => ({ slug, date, title: slug.toUpperCase(), description: `About ${slug}` })

describe('chooseAnnouncement', () => {
  it('records everything and announces nothing on the first run', () => {
    expect(chooseAnnouncement([post('a', '2026-01-01')], null)).toEqual({ next: { announced: [guidFor('a')], current: null }, announce: null })
  })
  it('does nothing when no post is new', () => {
    expect(chooseAnnouncement([post('a', '2026-01-01')], { announced: [guidFor('a')], current: null })).toEqual({ next: null, announce: null })
  })
  it('announces a backdated new post', () => {
    const { next, announce } = chooseAnnouncement([post('new', '2025-01-01'), post('old', '2026-06-01')], { announced: [guidFor('old')], current: null })
    expect(announce).toEqual({ slug: 'new', title: 'NEW', description: 'About new' })
    expect(next).toEqual({ announced: [guidFor('old'), guidFor('new')], current: announce })
  })
  it('announces only the newest of several new posts and marks all of them', () => {
    const { next, announce } = chooseAnnouncement([post('b', '2026-02-01'), post('c', '2026-03-01')], { announced: [], current: null })
    expect(announce.slug).toBe('c')
    expect(next.announced).toEqual([guidFor('b'), guidFor('c')])
  })
  it('never re-announces a post that was unpublished and republished', () => {
    const state = { announced: [guidFor('a')], current: null }
    expect(chooseAnnouncement([], state)).toEqual({ next: null, announce: null })
    expect(chooseAnnouncement([post('a', '2026-01-01')], state)).toEqual({ next: null, announce: null })
  })
})
```

- [ ] **Step 3: Run the tests to see them fail**

Run: `npx vitest run scripts/notify-lib.test.mjs`
Expected: FAIL, `notify-lib.mjs` does not exist.

- [ ] **Step 4: Write `scripts/notify-lib.mjs`**

```js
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
  const announce = { slug: newest.slug, title: newest.title, description: newest.description }
  return { next: { announced: [...state.announced, ...fresh.map((p) => guidFor(p.slug))], current: announce }, announce }
}
```

- [ ] **Step 5: Run the tests to see them pass**

Run: `npx vitest run scripts/notify-lib.test.mjs`
Expected: PASS.

- [ ] **Step 6: Write `scripts/notify-subscribers.mjs`**

```js
// Runs in .github/workflows/notify.yml after a successful Pages deploy.
import { readFileSync } from 'node:fs'
import { frontmatter, publishedSlugs } from './drafts.mjs'
import { isPushEndpoint } from '../workers/reactions/src/push-endpoint.ts'
import { chooseAnnouncement, publicKeyFromJwk, vapidJwt } from './notify-lib.mjs'

const API = 'https://api.khimani.dev'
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
      body: '',
    })
    return res.status
  } catch {
    return 'error'
  }
}

let after = 0
let sent = 0
let forbidden = 0
const gone = []
for (;;) {
  const { subscribers } = await api(`/push/subscribers?after=${after}`)
  if (subscribers.length === 0) break
  for (let i = 0; i < subscribers.length; i += BATCH) {
    const batch = subscribers.slice(i, i + BATCH)
    const statuses = await Promise.all(batch.map((s) => send(s.endpoint)))
    statuses.forEach((status, j) => {
      sent++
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
// 403 means our VAPID key or token is wrong, not that the reader left.
if (sent > 0 && forbidden * 2 > sent) {
  console.error('notify: most pushes were refused with 403, check VAPID_PRIVATE_KEY against the public key in src/lib/notify.ts')
  process.exit(1)
}
```

- [ ] **Step 7: Write `scripts/vapid-keygen.mjs` and generate the key pair**

```js
// One-off. The private key goes into the VAPID_PRIVATE_KEY GitHub secret; the public key into src/lib/notify.ts and public/sw.js.
import { generateKeyPairSync } from 'node:crypto'
import { publicKeyFromJwk } from './notify-lib.mjs'

const jwk = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' })
console.log(`VAPID_PRIVATE_KEY=${JSON.stringify(jwk)}`)
console.log(`VAPID_PUBLIC_KEY=${publicKeyFromJwk(jwk)}`)
```

Run: `node scripts/vapid-keygen.mjs > ~/.config/khimani-vapid.env && chmod 600 ~/.config/khimani-vapid.env && grep PUBLIC ~/.config/khimani-vapid.env`
Expected: one `VAPID_PUBLIC_KEY=` line with an 87-character base64url value. The private key never enters the repo. Pass the public value to Task 3.

- [ ] **Step 8: Write `.github/workflows/notify.yml`**

```yaml
name: Notify subscribers

on:
  workflow_run:
    workflows: [Deploy to GitHub Pages]
    types: [completed]

permissions:
  contents: read

# Never cancelled: a send stopped halfway is recorded as announced, so a cancel would drop readers.
concurrency:
  group: notify
  cancel-in-progress: false

jobs:
  notify:
    if: github.event.workflow_run.conclusion == 'success'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          ref: ${{ github.event.workflow_run.head_sha }}
      - uses: actions/setup-node@v6
        with:
          node-version: 24
      - run: node scripts/notify-subscribers.mjs
        env:
          NOTIFY_TOKEN: ${{ secrets.NOTIFY_TOKEN }}
          VAPID_PRIVATE_KEY: ${{ secrets.VAPID_PRIVATE_KEY }}
```

Node 24 on the runner strips types from the imported `.ts` file without a flag (since 23.6). No `pnpm install`: the script uses built-ins only.

- [ ] **Step 9: Check the sender loads and the build still works**

Run: `NOTIFY_TOKEN= node scripts/notify-subscribers.mjs; npx vitest run scripts/`
Expected: the script exits with `notify: NOTIFY_TOKEN and VAPID_PRIVATE_KEY must be set` (proves the `.ts` import resolves), and all script tests PASS, including `drafts.test.mjs`.

- [ ] **Step 10: Commit**

```bash
git add scripts/drafts.mjs scripts/postbuild.mjs scripts/notify-lib.mjs scripts/notify-lib.test.mjs scripts/notify-subscribers.mjs scripts/vapid-keygen.mjs .github/workflows/notify.yml
git commit -s -m "Send post notifications from a workflow after each successful deploy"
```

---

### Task 3: Service worker, manifest and client module

**Files:**
- Create: `public/sw.js`, `public/manifest.webmanifest`, `src/lib/notify.ts`, `src/lib/notify.test.ts`, `src/lib/use-notify.ts`
- Copy: `android-chrome-192x192.png`, `android-chrome-512x512.png` from the repo root into `public/`
- Modify: `index.html`

**Interfaces:**
- Consumes: the public key printed in Task 2 Step 7; `GET /push/current`, `PUT|DELETE /push/subscribers` from Task 1; `localeFromPath` from `src/i18n/paths.ts`.
- Produces: in `src/lib/notify.ts`: `VAPID_PUBLIC_KEY: string`, `type PushSupport = 'ok' | 'ios-browser' | 'none'`, `pushSupport(nav, win): PushSupport`, `isPostPath(pathname: string): boolean`, `shouldAsk(input: { pathname: string; support: PushSupport; permission: NotificationPermission; subscribed: boolean }): boolean`, `putEndpoint(endpoint: string): Promise<boolean>`, `deleteEndpoint(endpoint: string): Promise<void>`, `rememberLocale(pathname: string): Promise<void>`, `syncIfDue(endpoint: string, now?: number): Promise<void>`, `applicationServerKey(): Uint8Array`. In `src/lib/use-notify.ts`: `type NotifyPhase = 'loading' | 'off' | 'asking' | 'on' | 'blocked' | 'ios-browser' | 'none'` and `useNotify(active: boolean): { phase: NotifyPhase; ready: boolean; turnOn: () => void; turnOff: () => Promise<void> }` (yes buttons stay disabled until `ready`).

- [ ] **Step 1: Write the failing tests**

`src/lib/notify.test.ts`:

```ts
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { VAPID_PUBLIC_KEY, applicationServerKey, isPostPath, pushSupport, shouldAsk, syncIfDue } from './notify'

const win = (standalone = false, push = true) =>
  ({ matchMedia: () => ({ matches: standalone }), ...(push ? { PushManager: {}, Notification: {} } : {}) }) as unknown as Window
const nav = (extra: Record<string, unknown> = {}) => ({ maxTouchPoints: 0, userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', serviceWorker: {}, ...extra }) as unknown as Navigator

describe('pushSupport', () => {
  it('is ok on desktop Chrome or Firefox', () => expect(pushSupport(nav(), win())).toBe('ok'))
  it('is ios-browser in an iPhone Safari tab, without touching Notification', () =>
    expect(pushSupport(nav({ standalone: false }), win(false, false))).toBe('ios-browser'))
  it('is ok in an iPhone Home Screen app', () => expect(pushSupport(nav({ standalone: true }), win(true))).toBe('ok'))
  it('is ios-browser on an iPad that reports a Mac user agent', () =>
    expect(pushSupport(nav({ maxTouchPoints: 5, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15' }), win())).toBe('ios-browser'))
  it('is ok on a Mac, which has no touch points', () =>
    expect(pushSupport(nav({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15' }), win())).toBe('ok'))
  it('is none without a service worker or PushManager', () => {
    expect(pushSupport({ maxTouchPoints: 0, userAgent: '' } as unknown as Navigator, win())).toBe('none')
    expect(pushSupport(nav(), win(false, false))).toBe('none')
  })
})

describe('shouldAsk', () => {
  const base = { pathname: '/blog/hello-world/', support: 'ok' as const, permission: 'default' as NotificationPermission, subscribed: false }
  it('asks on a post', () => expect(shouldAsk(base)).toBe(true))
  it('asks on a localized post', () => expect(shouldAsk({ ...base, pathname: '/fi/blog/hello-world/' })).toBe(true))
  it('asks when permission was granted but the bell turned it off', () => expect(shouldAsk({ ...base, permission: 'granted' })).toBe(true))
  it.each([
    ['the blog index', { pathname: '/blog/' }],
    ['the home page', { pathname: '/' }],
    ['an iPhone tab', { support: 'ios-browser' as const }],
    ['no support', { support: 'none' as const }],
    ['denied permission', { permission: 'denied' as NotificationPermission }],
    ['an existing subscription', { subscribed: true }],
  ])('does not ask on %s', (_, over) => expect(shouldAsk({ ...base, ...over })).toBe(false))
})

describe('isPostPath', () => {
  it.each(['/blog/a/', '/blog/a', '/ja/blog/a/'])('%s is a post', (p) => expect(isPostPath(p)).toBe(true))
  it.each(['/blog/', '/blog', '/portfolio/a/', '/'])('%s is not', (p) => expect(isPostPath(p)).toBe(false))
})

describe('VAPID key', () => {
  it('decodes to a 65-byte uncompressed point', () => {
    const key = applicationServerKey()
    expect(key).toHaveLength(65)
    expect(key[0]).toBe(4)
  })
  it('matches the copy in public/sw.js', () => {
    expect(readFileSync('public/sw.js', 'utf8')).toContain(`const VAPID_PUBLIC_KEY = '${VAPID_PUBLIC_KEY}'`)
  })
})

describe('syncIfDue', () => {
  const store = new Map<string, string>()
  beforeEach(() => {
    store.clear()
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('re-sends after a failed PUT and records success only when the PUT works', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response(null, { status: 503 })).mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    await syncIfDue('https://fcm.googleapis.com/x', 1_000)
    expect(store.has('notify-synced')).toBe(false)
    await syncIfDue('https://fcm.googleapis.com/x', 2_000)
    expect(store.get('notify-synced')).toBe('2000')
    await syncIfDue('https://fcm.googleapis.com/x', 3_000)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('re-sends after a week', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    store.set('notify-synced', '0')
    await syncIfDue('https://fcm.googleapis.com/x', 7 * 24 * 3600 * 1000 + 1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
```

- [ ] **Step 2: Run them to see them fail**

Run: `npx vitest run src/lib/notify.test.ts`
Expected: FAIL, `./notify` does not exist.

- [ ] **Step 3: Write `src/lib/notify.ts`**

Paste the `VAPID_PUBLIC_KEY` value printed in Task 2 Step 7.

```ts
import { localeFromPath, stripLocale } from '../i18n/paths'

// Public by design. public/sw.js carries the same string; notify.test.ts checks they match.
export const VAPID_PUBLIC_KEY = '<the VAPID_PUBLIC_KEY value from Task 2 Step 7>'

const API = import.meta.env.VITE_REACTIONS_API ?? 'https://api.khimani.dev'
const SYNCED_KEY = 'notify-synced'
const WEEK_MS = 7 * 24 * 3600 * 1000

export type PushSupport = 'ok' | 'ios-browser' | 'none'

// Order matters: an iPhone Safari tab has no Notification or PushManager, and reading them throws.
export function pushSupport(nav: Navigator, win: Window): PushSupport {
  const standalone = win.matchMedia('(display-mode: standalone)').matches || (nav as Navigator & { standalone?: boolean }).standalone === true
  // iPadOS reports a Mac user agent; a real Mac has no touch points.
  const ios = 'standalone' in nav || (nav.maxTouchPoints > 1 && /Macintosh/.test(nav.userAgent))
  if (ios && !standalone) return 'ios-browser'
  if (!('serviceWorker' in nav) || !('PushManager' in win) || !('Notification' in win)) return 'none'
  return 'ok'
}

export const isPostPath = (pathname: string) => /^\/blog\/[^/]+\/?$/.test(stripLocale(pathname))

export function shouldAsk(input: { pathname: string; support: PushSupport; permission: NotificationPermission; subscribed: boolean }) {
  return isPostPath(input.pathname) && input.support === 'ok' && input.permission !== 'denied' && !input.subscribed
}

export function applicationServerKey() {
  const b64 = VAPID_PUBLIC_KEY.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0))
}

const send = (method: 'PUT' | 'DELETE', endpoint: string) =>
  fetch(`${API}/push/subscribers`, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint }) })

export async function putEndpoint(endpoint: string) {
  try {
    return (await send('PUT', endpoint)).ok
  } catch {
    return false
  }
}

export async function deleteEndpoint(endpoint: string) {
  await send('DELETE', endpoint).catch(() => {})
}

// public/sw.js reads this to open the post in the reader's language.
export async function rememberLocale(pathname: string) {
  const cache = await caches.open('notify')
  await cache.put('/__notify-locale', new Response(localeFromPath(pathname).prefix))
}

// A PUT that failed, or a row pruned by mistake, comes back on a later visit.
export async function syncIfDue(endpoint: string, now = Date.now()) {
  const last = Number(localStorage.getItem(SYNCED_KEY) ?? NaN)
  if (now - last < WEEK_MS) return
  if (await putEndpoint(endpoint)) localStorage.setItem(SYNCED_KEY, String(now))
}
```

`syncIfDue` with no stored value: `Number(null ?? NaN)` is `NaN`, and `now - NaN < WEEK_MS` is false, so it sends.

- [ ] **Step 4: Write `public/sw.js`**

```js
// Pushes carry no payload: the post comes from the Worker, so the sender needs no
// payload encryption. Every push must end in showNotification, or Safari revokes
// the permission and Chrome shows its own "updated in the background" notice.
const API = 'https://api.khimani.dev'
const VAPID_PUBLIC_KEY = '<the same VAPID_PUBLIC_KEY value>'

self.addEventListener('push', (event) => event.waitUntil(show()))

async function show() {
  let post = null
  try {
    const res = await fetch(`${API}/push/current`, { signal: AbortSignal.timeout(3000) })
    if (res.ok) post = await res.json()
  } catch {}
  return self.registration.showNotification(post ? `New post: ${post.title}` : 'New post on khimani.dev', {
    body: post ? post.description : '',
    icon: '/apple-touch-icon.png',
    tag: 'new-post',
    data: { slug: post ? post.slug : null },
  })
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(open(event.notification.data && event.notification.data.slug))
})

async function open(slug) {
  const saved = await (await caches.open('notify')).match('/__notify-locale')
  const prefix = saved ? await saved.text() : ''
  const url = new URL(slug ? `${prefix}/blog/${slug}/` : `${prefix}/blog/`, self.location.origin).href
  const tabs = await self.clients.matchAll({ type: 'window' })
  const tab = tabs.find((c) => new URL(c.url).origin === self.location.origin)
  // navigate() only works on a tab this worker controls; anything else opens a window.
  const moved = tab ? await tab.navigate(url).catch(() => null) : null
  if (moved) return moved.focus()
  return self.clients.openWindow(url)
}

// Firefox can rotate an endpoint; without this the old one is pruned while the bell still says on.
self.addEventListener('pushsubscriptionchange', (event) => event.waitUntil(resubscribe(event)))

async function resubscribe(event) {
  const sub =
    event.newSubscription ||
    (await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: VAPID_PUBLIC_KEY }))
  await fetch(`${API}/push/subscribers`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint: sub.endpoint }),
  })
}
```

- [ ] **Step 5: Add the manifest**

```bash
cp android-chrome-192x192.png android-chrome-512x512.png public/
```

`public/manifest.webmanifest`:

```json
{
  "name": "NovusEdge",
  "short_name": "NovusEdge",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#1a1a1a",
  "theme_color": "#1a1a1a",
  "icons": [
    { "src": "/android-chrome-192x192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/android-chrome-512x512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

In `index.html`, next to the RSS `<link rel="alternate">`, add `<link rel="manifest" href="/manifest.webmanifest" />`.

- [ ] **Step 6: Write `src/lib/use-notify.ts`**

```ts
import { useCallback, useEffect, useState } from 'react'
import { useHydrated } from './use-hydrated'
import { applicationServerKey, deleteEndpoint, pushSupport, putEndpoint, rememberLocale, syncIfDue } from './notify'

export type NotifyPhase = 'loading' | 'off' | 'asking' | 'on' | 'blocked' | 'ios-browser' | 'none'

// `active` is true while the pop-up or the bell panel is on screen: the service worker
// registers then, so the yes click can call subscribe() with no await before it (Safari).
export function useNotify(active: boolean) {
  const hydrated = useHydrated()
  const [phase, setPhase] = useState<NotifyPhase>('loading')
  const [reg, setReg] = useState<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    if (!hydrated) return
    const support = pushSupport(navigator, window)
    if (support !== 'ok') return setPhase(support)
    if (Notification.permission === 'denied') return setPhase('blocked')
    let live = true
    navigator.serviceWorker.getRegistration('/').then(async (existing) => {
      const sub = await existing?.pushManager.getSubscription()
      if (!live) return
      if (existing) setReg(existing)
      if (sub) void syncIfDue(sub.endpoint)
      setPhase(sub ? 'on' : 'off')
    })
    return () => {
      live = false
    }
  }, [hydrated])

  useEffect(() => {
    if (!active || reg || phase !== 'off') return
    navigator.serviceWorker.register('/sw.js').then(setReg, () => setPhase('none'))
  }, [active, reg, phase])

  const turnOn = useCallback(() => {
    if (!reg) return
    setPhase('asking')
    reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationServerKey() }).then(
      async (sub) => {
        setPhase('on')
        await rememberLocale(location.pathname)
        if (await putEndpoint(sub.endpoint)) localStorage.setItem('notify-synced', String(Date.now()))
      },
      () => setPhase(Notification.permission === 'denied' ? 'blocked' : 'off'),
    )
  }, [reg])

  const turnOff = useCallback(async () => {
    const sub = await reg?.pushManager.getSubscription()
    if (sub) {
      await deleteEndpoint(sub.endpoint)
      await sub.unsubscribe()
    }
    setPhase('off')
  }, [reg])

  return { phase, ready: reg !== null, turnOn, turnOff }
}
```

- [ ] **Step 7: Run the tests and typecheck**

Run: `npx vitest run src/lib/notify.test.ts && npx tsc --noEmit -p .`
Expected: PASS, no type errors.

- [ ] **Step 8: Commit**

```bash
git add public/sw.js public/manifest.webmanifest public/android-chrome-192x192.png public/android-chrome-512x512.png index.html src/lib/notify.ts src/lib/notify.test.ts src/lib/use-notify.ts
git commit -s -m "Service worker, web app manifest and client module for post notifications"
```

---

### Task 4: Pop-up, bell panel and strings

**Files:**
- Create: `src/components/notify-ask.tsx`, `src/components/notify-panel.tsx`
- Modify: `src/components/corner-menu.tsx`, `src/App.tsx`, `src/i18n/locales/en.json` (then the other five and the lock via the script)
- Delete: `src/routes/lab/notify.tsx` and its `NotifyLab`/`NotifyLive` lines in `src/App.tsx`

**Interfaces:**
- Consumes: `useNotify(active)` → `{ phase, ready, turnOn, turnOff }` and `shouldAsk`, `isPostPath`, `pushSupport` from Task 3; `StagePet`, `usePetPrefs`, `usePersona`, `a11ySide`, `prefersReducedMotion`, `slab`, `filledButton` (existing).
- Produces: `NotifyAsk` (default export, lazy-mounted in `App.tsx`), `NotifyPanel` (named export used by `CornerMenu`).

- [ ] **Step 1: Add the English strings**

Append to `src/i18n/locales/en.json` (keep the file's key order style):

```json
  "notify.menu": "Notifications",
  "notify.close": "Close",
  "notify.wheel.idle": "Ping you for new posts?",
  "notify.wheel.yes": "Yes please",
  "notify.wheel.asking": "Check your browser…",
  "notify.wheel.on": "Done. See you next post.",
  "notify.wheel.blocked": "Blocked in your browser settings.",
  "notify.stoat.idle": "psst. ping you for new posts?",
  "notify.stoat.yes": "yes",
  "notify.stoat.asking": "check your browser…",
  "notify.stoat.on": "nice. see you next post.",
  "notify.stoat.blocked": "your browser said no.",
  "notify.panel.off": "New posts as notifications",
  "notify.panel.turnOn": "Notify me",
  "notify.panel.on": "Notifications are on",
  "notify.panel.turnOff": "Turn off",
  "notify.panel.blocked": "Notifications are blocked for this site. Allow them from the lock icon in the address bar.",
  "notify.panel.ios": "On iPhone, tap Share, then Add to Home Screen, and open the site from there.",
  "notify.panel.none": "This browser can't show notifications.",
  "notify.panel.rss": "RSS feed"
```

- [ ] **Step 2: Write `src/components/notify-ask.tsx`**

Port `WheelBubble` and `StoatAsk` from `src/routes/lab/notify.tsx` (the approved look), with these changes: strings from `t('notify.wheel.*')` / `t('notify.stoat.*')`; the stoat's button text is `[ {t('notify.stoat.yes')} ]`; yes buttons get `disabled={!ready}`; the close button's `aria-label` is `t('notify.close')`; under reduced motion the entrance is `{ initial: { opacity: 0 }, animate: { opacity: 1 } }`.

```tsx
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, BellRing, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { prefersReducedMotion } from '../lib/motion'
import { isPostPath, pushSupport, shouldAsk } from '../lib/notify'
import { a11ySide } from '../lib/pet/corners'
import { usePersona } from '../lib/pet/persona'
import { usePetPrefs } from '../lib/pet/prefs-store'
import { useNotify, type NotifyPhase } from '../lib/use-notify'
import { useHydrated } from '../lib/use-hydrated'
import { StagePet } from './pet/stage-pet'
import { filledButton, slab } from './surfaces'

const OPEN_DELAY_MS = 3000
const AUTO_CLOSE_MS = 2500
type Shown = 'idle' | 'asking' | 'on' | 'blocked'

const shownFrom = (phase: NotifyPhase): Shown => (phase === 'asking' || phase === 'on' || phase === 'blocked' ? phase : 'idle')

export default function NotifyAsk() {
  const { t } = useTranslation()
  const hydrated = useHydrated()
  const { pathname } = useLocation()
  const side = a11ySide(usePersona())
  const [prefs] = usePetPrefs()
  const [open, setOpen] = useState(false)
  const notify = useNotify(open)
  const state = shownFrom(notify.phase)

  // Decided once per post: phase is known before the timer starts, so a reader who is
  // already subscribed never sees it.
  useEffect(() => {
    setOpen(false)
    if (!hydrated || !isPostPath(pathname) || notify.phase === 'loading') return
    const ask = shouldAsk({
      pathname,
      support: pushSupport(navigator, window),
      permission: notify.phase === 'blocked' ? 'denied' : 'default',
      subscribed: notify.phase === 'on',
    })
    if (!ask) return
    const timer = setTimeout(() => setOpen(true), OPEN_DELAY_MS)
    return () => clearTimeout(timer)
    // phase is read only to gate the first decision on this path
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, pathname, notify.phase === 'loading'])

  useEffect(() => {
    if (!open || (state !== 'on' && state !== 'blocked')) return
    const timer = setTimeout(() => setOpen(false), AUTO_CLOSE_MS)
    return () => clearTimeout(timer)
  }, [open, state])

  if (!hydrated) return null
  const props = { state, ready: notify.ready, turnOn: notify.turnOn, close: () => setOpen(false), side, t }
  return (
    <AnimatePresence>
      {open && (prefs.on ? <StoatAsk key="stoat" {...props} /> : <WheelBubble key="wheel" {...props} />)}
    </AnimatePresence>
  )
}
```

Then `WheelBubble` and `StoatAsk` as in the lab file, positioned `fixed bottom-[calc(5.25rem+var(--corner-lift,0px))] z-50 ${side === 'right' ? 'right-6' : 'left-6'}` and `fixed bottom-4 z-50 ${side === 'right' ? 'right-24' : 'left-24'}` respectively, with their line map replaced by `t(\`notify.wheel.${state}\`)` / `t(\`notify.stoat.${state}\`)`, the bell icon `state === 'on' ? BellRing : Bell`, and a close button `<button type="button" onClick={close} aria-label={t('notify.close')} className="absolute right-2 top-2 rounded p-1 opacity-60 hover:text-gold hover:opacity-100"><X className="h-3.5 w-3.5" /></button>`. Use `role="dialog"` with `aria-label={t('notify.menu')}` on each pop-up's root and a polite live region (`<p role="status" aria-live="polite" className="sr-only">`) carrying the current line.

- [ ] **Step 3: Write `src/components/notify-panel.tsx`**

```tsx
import { Rss } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNotify } from '../lib/use-notify'
import { filledButton } from './surfaces'

export function NotifyPanel() {
  const { t } = useTranslation()
  const { phase, ready, turnOn, turnOff } = useNotify(true)
  const line = {
    loading: '',
    off: t('notify.panel.off'),
    asking: t('notify.wheel.asking'),
    on: t('notify.panel.on'),
    blocked: t('notify.panel.blocked'),
    'ios-browser': t('notify.panel.ios'),
    none: t('notify.panel.none'),
  }[phase]
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p aria-live="polite">{line}</p>
      {phase === 'off' && (
        <button type="button" onClick={turnOn} disabled={!ready} className={`${filledButton} self-start px-3 py-1.5 font-semibold disabled:opacity-60`}>
          {t('notify.panel.turnOn')}
        </button>
      )}
      {phase === 'on' && (
        <button type="button" onClick={() => void turnOff()} className="self-start underline underline-offset-4 hover:text-gold">
          {t('notify.panel.turnOff')}
        </button>
      )}
      <a href="/feed.xml" className="inline-flex items-center gap-1.5 self-start font-mono text-xs uppercase tracking-[0.25em] opacity-70 hover:text-gold hover:opacity-100">
        <Rss className="h-3.5 w-3.5" /> {t('notify.panel.rss')}
      </a>
    </div>
  )
}
```

- [ ] **Step 4: Add the bell to the corner wheel**

In `src/components/corner-menu.tsx`:
1. `import { Bell } from 'lucide-react'` (add to the existing import) and `import { NotifyPanel } from './notify-panel'`.
2. `type Open = 'none' | 'wheel' | 'reactions' | 'a11y' | 'notify'`, and widen `openPanel` to `(panel: 'reactions' | 'a11y' | 'notify')`.
3. Insert into `items` before `share`: `{ id: 'notify', label: t('notify.menu'), icon: lucide(Bell), onSelect: () => openPanel('notify') },`. With reactions present the wheel holds five items; check in the browser (Task 6) that the arc still fits, and if it crowds, drop `ITEM_RADIUS` spacing per the comment in `wheel.tsx`.
4. Inside `<AnimatePresence>`, add after the `a11y` panel:

```tsx
        {open === 'notify' && (
          <motion.div
            key="notify"
            role="group"
            aria-label={t('notify.menu')}
            className={`${panelClass} w-72 rounded-lg border border-charcoal/20 bg-bone p-4 shadow-xl dark:border-bone/20 dark:bg-charcoal`}
            {...panelMotion}
          >
            <NotifyPanel />
          </motion.div>
        )}
```

- [ ] **Step 5: Mount the pop-up and remove the lab**

In `src/App.tsx`: delete the `NotifyLab` and `NotifyLive` constants, the `lab/notify` route and the `<NotifyLive />` block. Add `const NotifyAsk = lazy(() => import('./components/notify-ask'))` next to the other lazy imports and, right after `<CornerMenu />`, `<Suspense fallback={null}><NotifyAsk /></Suspense>`. Then `git rm src/routes/lab/notify.tsx` (the file was never committed: plain `rm` it if `git rm` refuses).

- [ ] **Step 6: Translate the strings**

Run: `pnpm i18n:translate && pnpm i18n:check`
Expected: the five locale files and `src/i18n/translations.lock.json` gain the `notify.*` keys; the check passes. Read the `notify.stoat.*` lines in each locale and lowercase any that came back capitalised (de, fi, sv; ja and zh have no case).

- [ ] **Step 7: Typecheck and run the full suite**

Run: `npx tsc --noEmit -p . && pnpm test`
Expected: no type errors; all tests PASS. If `src/prerender.test.tsx` times out while a dev server is running, rerun that file alone.

- [ ] **Step 8: Commit**

```bash
git add src/components/notify-ask.tsx src/components/notify-panel.tsx src/components/corner-menu.tsx src/App.tsx src/i18n/locales src/i18n/translations.lock.json
git commit -s -m "Ask readers about post notifications from the stoat or the corner wheel, and add the bell"
```

---

### Task 5: Privacy page

**Files:**
- Modify: `src/routes/privacy/index.tsx`

- [ ] **Step 1: Add the section after "Reactions"**

```tsx
          <h2>Post notifications</h2>
          <p>
            If you turn on notifications for new posts, your browser asks its push service (Google for Chrome, Mozilla for
            Firefox, Apple for Safari, Microsoft for Edge) for a push address, and sends that address to the same service at
            api.khimani.dev. The address is all it keeps. It identifies that browser's subscription and nothing else about
            you. Your browser also stores a small background script and your language setting, so a notification opens the
            post in your language.
          </p>
          <p>
            When a new post goes up, a job sends an empty message to every stored address through those push services, and
            your browser fetches the post's title to show it. Turning notifications off from the bell in the corner menu
            deletes your address. An address the push service reports as gone is deleted the next time a post is sent.
            Saving an address counts against the same daily per-connection limit as reactions, kept as a scrambled hash for
            a day. The legal basis is your consent (GDPR Art. 6(1)(a)), which you withdraw by turning notifications off.
          </p>
```

Also add the push services to the page's "other services your browser contacts" list and the background script to its "on your device" list, matching each list's existing wording.

- [ ] **Step 2: Run the privacy and prerender tests**

Run: `npx vitest run src/prerender.test.tsx`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/routes/privacy/index.tsx
git commit -s -m "Privacy notice: post notifications"
```

---

### Task 6: Rollout and browser checks (owner present)

No code. Each step needs the owner's go before it runs, because each one changes something live.

- [ ] **Step 1: Apply the migration remotely**

Run from `workers/reactions/`: `npx cf d1 migrations apply khimani-reactions --remote --dir migrations`
Expected: `0003_push.sql` applied.

- [ ] **Step 2: Set the Worker secret and deploy**

Generate the token: `openssl rand -base64 32 | tr -d '=+/' > ~/.config/khimani-notify-token && chmod 600 ~/.config/khimani-notify-token`. Set it with `npx cf workers secrets update` for script `khimani-reactions`, name `NOTIFY_TOKEN` (check `npx cf workers secrets update --help` for the flag names). Deploy with `npx cf deploy` from `workers/reactions/`.
Expected: `curl -s https://api.khimani.dev/push/current` answers `{"error":"not found"}` with status 404, and `curl -s -o /dev/null -w '%{http_code}' https://api.khimani.dev/push/state` answers 401.

- [ ] **Step 3: Add the GitHub secrets**

`gh secret set NOTIFY_TOKEN < ~/.config/khimani-notify-token` and `gh secret set VAPID_PRIVATE_KEY --body "$(sed -n 's/^VAPID_PRIVATE_KEY=//p' ~/.config/khimani-vapid.env)"`.

- [ ] **Step 4: Browser checks on the dev server**

With `VITE_REACTIONS_API` unset (so the site talks to the live Worker), in the owner's Chrome tab via chrome-devtools: open a post, wait 3 s, see the stoat (friends on) and the wheel bubble (friends off), click yes, allow, see "Done", confirm the endpoint row exists (`npx cf d1 execute khimani-reactions --remote --command "SELECT COUNT(*) FROM push_subscribers"`), reload and confirm no pop-up, open the bell and see "Notifications are on", turn off and confirm the row is gone. Screenshot at 1280 and 390, light and dark. Check the wheel arc with five items.

- [ ] **Step 5: End-to-end push**

Subscribe again, then run the sender by hand against a temporary state that marks one post as new: `PUT /push/state` with `announced` missing the newest slug (curl with the bearer token), then `node --env-file=~/.config/khimani-vapid.env scripts/notify-subscribers.mjs` with `NOTIFY_TOKEN` exported. Expected: the notification arrives in Chrome with the post's title and description, and clicking it opens the post. Repeat subscribe and receive in Firefox. Then on the owner's iPhone: add the site to the Home Screen, open it there, subscribe from the bell, rerun the sender, and confirm the notification shows. If it does not, stop: the spec's open risk applies.

- [ ] **Step 6: Merge**

Merge to main and push. The deploy runs, then `Notify subscribers` runs. Its first real run logs `notify: no new post` (state already exists from Step 5) or `first run, recorded N posts`.

- [ ] **Step 7: Docket records**

A Sonnet subagent records the decisions in the docket ledger: web push over email (cost), payload-less pushes with the post held in the Worker, the separate never-cancelled notify workflow, the shared endpoint rule, and the pop-up rule. Commit the ledger with the work.
