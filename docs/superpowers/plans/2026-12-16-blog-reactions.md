# Blog reactions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Readers react to a post with up to 13 animated Noto emoji from a floating pill; counts live in a Cloudflare Worker + D1 at `api.khimani.dev`.

**Architecture:** A standalone Worker package in `workers/reactions/` (one `src/index.ts`, plain SQL migration, `cloudflare.config.ts` for `cf`), tested from the root Vitest run against a `node:sqlite` fake of D1. The site gets a pure client module `src/lib/reactions.ts` (emoji table, ordering, reader storage, write queue), a component `src/components/reactions-pill.tsx`, and a `PostReactions` mount in `src/routes/blog/post.tsx`. Emoji assets are fetched once by a script and committed.

**Tech Stack:** Cloudflare Workers + D1 via the `cf` CLI 0.15, TypeScript, React 19, Tailwind 4, `lottie-web` 5.13 (light build), Vitest 4 on Node 26 (`node:sqlite`), ImageMagick 7 (`magick`).

**Spec:** `docs/superpowers/specs/2026-12-16-blog-reactions-design.md`

## Global Constraints

- The 13 names, in this grid order: `clap, heart, mindblown, joy, sob, sparkles, dancer, wilted, thinking, skull, moai, fire, party`. They are the API's `emoji` values.
- API default URL in source: `import.meta.env.VITE_REACTIONS_API ?? 'https://api.khimani.dev'`. CI sets nothing.
- Worker: name `khimani-reactions`, `domains: ['api.khimani.dev']`, `workersDev: false`, no workers.dev phase.
- Every Worker response: `Cache-Control: no-store`, `Vary: Origin`, `Access-Control-Allow-Origin` echoed when the origin is allowed. Preflight adds `Access-Control-Allow-Methods: GET, PUT, DELETE`, `Access-Control-Allow-Headers: X-Reader`, `Access-Control-Max-Age: 7200`.
- `X-Reader` is a lowercase UUID; GET sends no custom header.
- Slug pattern `^[a-z0-9-]{1,100}$`. 60 writes per address per UTC day; IPv6 keyed on /64.
- Every `cf` project command runs from `workers/reactions/`, never the repo root.
- Reduced motion goes through `prefersReducedMotion()` in `src/lib/motion.ts`; with it on, no Lottie code or JSON is fetched.
- Client-only output is gated on `useHydrated()` from `src/lib/use-hydrated.ts`, never on `typeof document`.
- UI arrows/icons are SVG components, never glyphs. No em dashes in copy or commits. Commits use `git commit -s`, no co-author trailer.
- New UI strings go in `src/i18n/locales/en.json`, then `pnpm i18n:translate`, then commit the five other catalogs and `src/i18n/translations.lock.json`.

## Review Focus

1. A reader on a phone at 320px with the listen bar open: the pill must not cover the listen bar or the corner buttons. Owned by Task 6's browser pass (measured on the dev fixture post).
2. A slug published minutes ago, while GitHub Pages still serves the old feed: the first PUT must refetch rather than 404 forever. Test in Task 2 ("refetches a stale feed on a miss").
3. The API down or blocked by an extension: the page must not show a broken pill or throw. Test in Task 5 (`loadCounts` resolves `null` on a network error).
4. `localStorage` throwing (Safari private mode, blocked storage): reacting must still work for the session. Test in Task 4 ("falls back to memory when storage throws").
5. A `CF-Connecting-IP` that is an IPv4-mapped IPv6 address or absent (local dev): must not crash or lump every reader into one bucket. Test in Task 2 (`addressKey` cases).

---

## File map

| File | Task | Responsibility |
|---|---|---|
| `scripts/reaction-emoji.mjs` | 1 | Download Lottie + webp, write 96px rest-frame PNGs and CREDITS.txt |
| `public/assets/reactions/*` | 1 | Committed assets (13 json, 13 png, CREDITS.txt) |
| `workers/reactions/package.json`, `tsconfig.json`, `cloudflare.config.ts` | 3 | Worker package and `cf` config |
| `workers/reactions/migrations/0001_init.sql` | 2 | D1 schema (spec's SQL verbatim) |
| `workers/reactions/src/index.ts` | 2 | Routes, CORS, validation, feed check, rate limit, cron |
| `workers/reactions/src/index.test.ts` | 2 | Worker tests through `fetch`, with `node:sqlite` fake |
| `src/lib/reactions.ts` | 4 | Emoji table, ordering, reader id + own set, write queue, API calls |
| `src/lib/reactions.test.ts` | 4 | Ordering, storage fallback, queue ordering, worker/site list parity |
| `src/components/reactions-pill.tsx` | 5 | Pill, grid, Lottie playback, error line, credit |
| `src/routes/blog/post.tsx` | 6 | `PostReactions` mount + `REACTIONS_PLACEMENT` |
| `src/components/client-rails.test.tsx` | 6 | Add the pill to the hydration guard |
| `src/i18n/locales/*.json`, `translations.lock.json` | 5 | Strings |

Lanes: Tasks 2-3 (Worker) and Tasks 1, 4-5 (site) are independent and can run in two worktrees under `.claude/worktrees/`. Task 6 joins them. Task 7 is deploy and needs the khimani.dev zone active (its nameservers still pointed at GoDaddy on 2026-12-16 00:50).

---

### Task 1: Emoji assets

**Files:**
- Create: `scripts/reaction-emoji.mjs`
- Create (generated, committed): `public/assets/reactions/{clap,…,party}.json`, `.png`, `CREDITS.txt`

**Interfaces:**
- Produces: `/assets/reactions/<name>.png` (96x96, rest pose) and `/assets/reactions/<name>.json` (Lottie) for each of the 13 names.

The rest frame is a Lottie frame number, but the PNG comes from the animated `512.webp`, whose frames have their own delays. The script converts the Lottie frame to a time (`frame / lottie.fr`) and picks the webp frame whose cumulative delay covers that time.

- [ ] **Step 1: Write the script**

```js
// One-off: fetches Google's Noto animated emoji and writes the committed reaction assets.
// Needs ImageMagick 7 (`magick`) on PATH. Rerun only to change the emoji set.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const OUT = 'public/assets/reactions'
const BASE = 'https://fonts.gstatic.com/s/e/notoemoji/latest'

// [name, codepoint, rest frame]. null = use the lottie's "rest" marker.
// Frame numbers for the marker-less ones were measured in the spec review.
const EMOJI = [
  ['clap', '1f44f', null],
  ['heart', '2764_fe0f', 75],
  ['mindblown', '1f92f', 29],
  ['joy', '1f602', 116],
  ['sob', '1f62d', 100],
  ['sparkles', '2728', null],
  ['dancer', '1f483', null],
  ['wilted', '1f940', null],
  ['thinking', '1f914', null],
  ['skull', '1f480', 4],
  ['moai', '1f5ff', 0],
  ['fire', '1f525', null],
  ['party', '1f389', 25],
]

async function get(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

function restFrame(lottie, fixed, name) {
  if (fixed !== null) return fixed
  const marker = (lottie.markers ?? []).find((m) => m.cm === 'rest')
  if (!marker) throw new Error(`${name}: no rest marker`)
  return marker.tm
}

// Index of the webp frame showing time `seconds`; delays are in 1/100 s ticks.
function webpFrameAt(webpPath, seconds) {
  const delays = execFileSync('magick', ['identify', '-format', '%T\n', webpPath], { encoding: 'utf8' })
    .trim().split('\n').map(Number)
  let elapsed = 0
  for (let i = 0; i < delays.length; i++) {
    elapsed += delays[i] / 100
    if (elapsed > seconds) return i
  }
  return delays.length - 1
}

mkdirSync(OUT, { recursive: true })
const scratch = mkdtempSync(join(tmpdir(), 'reaction-emoji-'))

for (const [name, cp, fixed] of EMOJI) {
  const json = await get(`${BASE}/${cp}/lottie.json`)
  const lottie = JSON.parse(json.toString('utf8'))
  writeFileSync(join(OUT, `${name}.json`), json)

  const webp = join(scratch, `${name}.webp`)
  writeFileSync(webp, await get(`${BASE}/${cp}/512.webp`))
  const frame = restFrame(lottie, fixed, name)
  const index = webpFrameAt(webp, frame / lottie.fr)
  execFileSync('magick', [`${webp}[${index}]`, '-coalesce', '-resize', '96x96', '-strip', join(OUT, `${name}.png`)])
  console.log(`${name}: lottie frame ${frame} -> webp frame ${index}`)
}

writeFileSync(
  join(OUT, 'CREDITS.txt'),
  'Animated emoji: Noto by Google (https://googlefonts.github.io/noto-emoji-animation/),\n' +
    'licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/legalcode).\n' +
    'Resized to 96px PNG rest frames; Lottie files unmodified.\n',
)
```

Note: `-coalesce` must come after the frame selector only if ImageMagick needs prior frames to compose a partial frame. If a PNG comes out with holes, change the call to `magick <webp> -coalesce` then select `[index]` from the coalesced sequence: `['magick', webp, '-coalesce', '-delete', `0-${index - 1}`, …]`. Check by eye in Step 3.

- [ ] **Step 2: Run it**

Run: `node scripts/reaction-emoji.mjs`
Expected: 13 lines `name: lottie frame N -> webp frame M`, files in `public/assets/reactions/`.

- [ ] **Step 3: Look at the PNGs**

Run: `magick montage public/assets/reactions/*.png -tile 13x1 -geometry +4+4 -background '#f0ebe0' /tmp/claude-1000/s/385302166931/scratchpad/reactions-rest.png` and open the result with the Read tool. Every emoji must be whole and in its resting pose (heart full, skull upright, party popper closed). Also check sizes: `du -ch public/assets/reactions/*.json | tail -1` (expect under ~1.2 MB raw; ~250 KB gzipped).

- [ ] **Step 4: Commit**

```bash
git add scripts/reaction-emoji.mjs public/assets/reactions
git commit -s -m "Add the 13 Noto reaction emoji as Lottie files and rest-frame PNGs"
```

---

### Task 2: Worker handler and schema

**Files:**
- Create: `workers/reactions/migrations/0001_init.sql`
- Create: `workers/reactions/src/index.ts`
- Test: `workers/reactions/src/index.test.ts` (collected by the root `pnpm test`)

**Interfaces:**
- Produces: `export const EMOJI: readonly string[]` (the 13 names), `export function addressKey(ip: string | null): string`, `export interface Env { DB: Db; ALLOWED_ORIGIN: string; FEED_URL?: string }`, `export default { fetch(req, env): Promise<Response>, scheduled(event, env): Promise<void> }`.
- `index.ts` imports nothing Worker-specific: `Db` is a structural subset of `D1Database`, so Node runs it.

- [ ] **Step 1: Write the migration** (the spec's SQL, verbatim)

`workers/reactions/migrations/0001_init.sql`:

```sql
CREATE TABLE reactions (
  slug TEXT NOT NULL,
  emoji TEXT NOT NULL,
  reader TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (slug, emoji, reader)
);
CREATE TABLE counts (
  slug TEXT NOT NULL,
  emoji TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (slug, emoji)
) WITHOUT ROWID;
CREATE TRIGGER reactions_added AFTER INSERT ON reactions BEGIN
  INSERT INTO counts (slug, emoji, n) VALUES (NEW.slug, NEW.emoji, 1)
  ON CONFLICT (slug, emoji) DO UPDATE SET n = n + 1;
END;
CREATE TRIGGER reactions_removed AFTER DELETE ON reactions BEGIN
  UPDATE counts SET n = n - 1 WHERE slug = OLD.slug AND emoji = OLD.emoji;
END;
CREATE TABLE ip_writes (
  day TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (day, ip_hash)
);
CREATE TABLE salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
```

- [ ] **Step 2: Write the failing tests**

`workers/reactions/src/index.test.ts`:

```ts
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Db, Env } from './index'

const SCHEMA = readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8')
const ORIGIN = 'https://khimani.dev'
const FEED = 'https://khimani.dev/feed.xml'
const READER_A = '0b0e7d6c-6f1e-4c55-9d2f-0f6c3c0f9a01'
const READER_B = '7a1c2d3e-4f50-4a6b-8c7d-9e0f1a2b3c4d'

// D1's prepare/bind/first/all/run over node:sqlite, enough for the Worker's queries.
function fakeD1(): { db: Db; raw: DatabaseSync } {
  const raw = new DatabaseSync(':memory:')
  raw.exec(SCHEMA)
  const db: Db = {
    prepare(sql) {
      const stmt = raw.prepare(sql)
      const bound = (args: unknown[]) => ({
        bind: (...next: unknown[]) => bound(next),
        first: async <T>() => ((stmt.get(...(args as never[])) as T) ?? null),
        all: async <T>() => ({ results: stmt.all(...(args as never[])) as T[] }),
        run: async () => {
          stmt.run(...(args as never[]))
          return {}
        },
      })
      return bound([])
    },
  }
  return { db, raw }
}

let worker: typeof import('./index').default
let addressKey: typeof import('./index').addressKey
let env: Env
let raw: DatabaseSync
let feedBody: string
let feedFetches: number

beforeEach(async () => {
  // The slug cache is module state; a fresh module per test keeps tests independent.
  vi.resetModules()
  ;({ default: worker, addressKey } = await import('./index'))
  const fake = fakeD1()
  raw = fake.raw
  env = { DB: fake.db, ALLOWED_ORIGIN: ORIGIN, FEED_URL: FEED }
  feedBody = '<rss><item><link>https://khimani.dev/blog/hello-world/</link></item></rss>'
  feedFetches = 0
  vi.stubGlobal('fetch', async (url: string) => {
    expect(url).toBe(FEED)
    feedFetches++
    return new Response(feedBody)
  })
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-16T12:00:00Z'))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function req(method: string, path: string, opts: { reader?: string; ip?: string; origin?: string } = {}) {
  const headers = new Headers({ Origin: opts.origin ?? ORIGIN, 'CF-Connecting-IP': opts.ip ?? '203.0.113.7' })
  if (opts.reader) headers.set('X-Reader', opts.reader)
  return worker.fetch(new Request(`https://api.khimani.dev${path}`, { method, headers }), env)
}

const body = async (res: Response) => (await res.json()) as { counts: Record<string, number> }

describe('CORS', () => {
  it('answers a preflight with 204 and the allowed methods and header', async () => {
    const res = await req('OPTIONS', '/reactions/hello-world/heart')
    expect(res.status).toBe(204)
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN)
    expect(res.headers.get('Access-Control-Allow-Methods')).toBe('GET, PUT, DELETE')
    expect(res.headers.get('Access-Control-Allow-Headers')).toBe('X-Reader')
    expect(res.headers.get('Access-Control-Max-Age')).toBe('7200')
  })

  it.each([
    ['200', () => req('GET', '/reactions/hello-world')],
    ['400', () => req('PUT', '/reactions/hello-world/heart', { reader: 'nope' })],
    ['404', () => req('GET', '/nothing')],
  ])('sets CORS, Vary and no-store on a %s', async (_, call) => {
    const res = await call()
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN)
    expect(res.headers.get('Vary')).toBe('Origin')
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('leaves out Allow-Origin for an origin not on the list', async () => {
    const res = await req('GET', '/reactions/hello-world', { origin: 'https://evil.example' })
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull()
  })
})

describe('reactions', () => {
  it('returns empty counts for a slug nobody reacted to, without reading the feed', async () => {
    const res = await req('GET', '/reactions/not-a-post')
    expect(res.status).toBe(200)
    expect(await body(res)).toEqual({ counts: {} })
    expect(feedFetches).toBe(0)
  })

  it('counts a PUT once however often it is sent', async () => {
    await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })
    const res = await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })
    expect(await body(res)).toEqual({ counts: { heart: 1 } })
    await req('PUT', '/reactions/hello-world/heart', { reader: READER_B })
    expect(await body(await req('GET', '/reactions/hello-world'))).toEqual({ counts: { heart: 2 } })
  })

  it('removes a reaction, and a DELETE of a missing one changes nothing', async () => {
    await req('PUT', '/reactions/hello-world/fire', { reader: READER_A })
    await req('PUT', '/reactions/hello-world/fire', { reader: READER_B })
    await req('DELETE', '/reactions/hello-world/fire', { reader: READER_A })
    const res = await req('DELETE', '/reactions/hello-world/fire', { reader: READER_A })
    expect(res.status).toBe(200)
    expect(await body(res)).toEqual({ counts: { fire: 1 } })
  })

  it('leaves zero counts out of GET', async () => {
    await req('PUT', '/reactions/hello-world/moai', { reader: READER_A })
    await req('DELETE', '/reactions/hello-world/moai', { reader: READER_A })
    expect(await body(await req('GET', '/reactions/hello-world'))).toEqual({ counts: {} })
  })

  it('rejects an unknown emoji with 404', async () => {
    expect((await req('PUT', '/reactions/hello-world/poop', { reader: READER_A })).status).toBe(404)
  })

  it.each(['nope', READER_A.toUpperCase(), ''])('rejects X-Reader %j with 400', async (reader) => {
    const res = await req('PUT', '/reactions/hello-world/heart', { reader: reader || undefined })
    expect(res.status).toBe(400)
  })

  it('rejects a PUT on a slug missing from the feed with 404', async () => {
    expect((await req('PUT', '/reactions/not-a-post/heart', { reader: READER_A })).status).toBe(404)
  })

  it('rejects a malformed slug with 404 before reading the feed', async () => {
    expect((await req('PUT', '/reactions/Bad_Slug/heart', { reader: READER_A })).status).toBe(404)
    expect(feedFetches).toBe(0)
  })
})

describe('feed check', () => {
  it('caches the slug list', async () => {
    await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })
    await req('PUT', '/reactions/hello-world/fire', { reader: READER_A })
    expect(feedFetches).toBe(1)
  })

  it('refetches a stale feed on a miss after 60 seconds, not before', async () => {
    await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })
    feedBody += '<link>https://khimani.dev/blog/new-post/</link>'
    expect((await req('PUT', '/reactions/new-post/heart', { reader: READER_A })).status).toBe(404)
    vi.setSystemTime(new Date('2026-12-16T12:01:01Z'))
    expect((await req('PUT', '/reactions/new-post/heart', { reader: READER_A })).status).toBe(200)
    expect(feedFetches).toBe(2)
  })

  it('keeps the last list when a refetch fails', async () => {
    await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })
    vi.stubGlobal('fetch', async () => new Response('down', { status: 500 }))
    vi.setSystemTime(new Date('2026-12-16T12:11:00Z'))
    expect((await req('PUT', '/reactions/hello-world/fire', { reader: READER_A })).status).toBe(200)
  })

  it('returns 503 with no list at all', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new Error('offline')
    })
    expect((await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })).status).toBe(503)
  })

  it('skips the check when FEED_URL is unset (local dev)', async () => {
    env.FEED_URL = undefined
    expect((await req('PUT', '/reactions/a-draft/heart', { reader: READER_A })).status).toBe(200)
    expect(feedFetches).toBe(0)
  })
})

describe('rate limit', () => {
  const putMany = async (n: number, ip: string) => {
    let last: Response | undefined
    for (let i = 0; i < n; i++) {
      const emoji = i % 2 ? 'heart' : 'fire'
      last = await req(i % 2 ? 'PUT' : 'DELETE', `/reactions/hello-world/${emoji}`, { reader: READER_A, ip })
    }
    return last!
  }

  it('refuses the 61st write of a day with 429, and resets the next day', async () => {
    expect((await putMany(60, '203.0.113.7')).status).toBe(200)
    expect((await putMany(1, '203.0.113.7')).status).toBe(429)
    vi.setSystemTime(new Date('2026-12-17T00:00:01Z'))
    expect((await putMany(1, '203.0.113.7')).status).toBe(200)
  })

  it('shares one limit across a /64', async () => {
    await putMany(60, '2001:db8:1:2:aaaa::1')
    expect((await putMany(1, '2001:db8:1:2:bbbb:cccc:dddd:eeee')).status).toBe(429)
    expect((await putMany(1, '2001:db8:1:3::1')).status).toBe(200)
  })

  it('agrees on one salt when two first writes of a day race', async () => {
    await Promise.all([
      req('PUT', '/reactions/hello-world/heart', { reader: READER_A }),
      req('PUT', '/reactions/hello-world/fire', { reader: READER_B }),
    ])
    expect(raw.prepare('SELECT count(*) AS c FROM salts').get()).toEqual({ c: 1 })
    expect(raw.prepare('SELECT n FROM ip_writes').all()).toEqual([{ n: 2 }])
  })

  it('stores a hash, never the address', async () => {
    await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })
    const { ip_hash } = raw.prepare('SELECT ip_hash FROM ip_writes').get() as { ip_hash: string }
    expect(ip_hash).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe('addressKey', () => {
  it.each([
    ['203.0.113.7', '203.0.113.7'],
    ['2001:db8:1:2:aaaa::1', '2001:db8:1:2::/64'],
    ['2001:DB8:0001:0002::', '2001:db8:1:2::/64'],
    ['::1', '0:0:0:0::/64'],
    ['::ffff:203.0.113.7', '203.0.113.7'],
    [null, 'unknown'],
  ])('%s -> %s', (ip, key) => {
    expect(addressKey(ip)).toBe(key)
  })
})

describe('cron', () => {
  it('deletes rate-limit rows and salts from earlier days', async () => {
    await req('PUT', '/reactions/hello-world/heart', { reader: READER_A })
    vi.setSystemTime(new Date('2026-12-17T00:05:00Z'))
    await worker.scheduled({} as never, env)
    expect(raw.prepare('SELECT count(*) AS c FROM ip_writes').get()).toEqual({ c: 0 })
    expect(raw.prepare('SELECT count(*) AS c FROM salts').get()).toEqual({ c: 0 })
    expect(raw.prepare('SELECT count(*) AS c FROM reactions').get()).toEqual({ c: 1 })
  })
})
```

- [ ] **Step 3: Run the tests, see them fail**

Run: `pnpm vitest run workers/reactions`
Expected: FAIL, `Cannot find module './index'`.

- [ ] **Step 4: Write the Worker**

`workers/reactions/src/index.ts`:

```ts
// Structural subset of D1Database, so the root Vitest run can drive this file with node:sqlite.
export interface Stmt {
  bind(...values: unknown[]): Stmt
  first<T>(): Promise<T | null>
  all<T>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}
export interface Db {
  prepare(sql: string): Stmt
}
export interface Env {
  DB: Db
  // Comma-separated origins.
  ALLOWED_ORIGIN: string
  // Unset in local dev, where no feed exists; the slug check is skipped.
  FEED_URL?: string
}

// Grid order. Renaming one is a data migration; src/lib/reactions.ts keeps the same list.
export const EMOJI = ['clap', 'heart', 'mindblown', 'joy', 'sob', 'sparkles', 'dancer', 'wilted', 'thinking', 'skull', 'moai', 'fire', 'party']

const SLUG = /^[a-z0-9-]{1,100}$/
const READER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const DAILY_WRITES = 60
const FEED_TTL = 10 * 60_000
// A new post gets shared while GitHub Pages still serves the old feed.
const FEED_MISS_RETRY = 60_000

let feed: { slugs: Set<string>; at: number } | null = null

async function refreshFeed(url: string) {
  try {
    const res = await fetch(url)
    if (!res.ok) return
    const xml = await res.text()
    feed = { slugs: new Set([...xml.matchAll(/\/blog\/([a-z0-9-]+)\//g)].map((m) => m[1])), at: Date.now() }
  } catch {
    // keep the last list
  }
}

// true/false = known or not; null = no list could be loaded.
async function isPublished(slug: string, url: string): Promise<boolean | null> {
  if (!feed || Date.now() - feed.at > FEED_TTL) await refreshFeed(url)
  if (feed && !feed.slugs.has(slug) && Date.now() - feed.at > FEED_MISS_RETRY) await refreshFeed(url)
  return feed ? feed.slugs.has(slug) : null
}

// IPv6 is keyed on its /64: one home connection can rotate through the whole prefix.
export function addressKey(ip: string | null): string {
  if (!ip) return 'unknown'
  if (!ip.includes(':')) return ip
  const mapped = ip.match(/:(\d+\.\d+\.\d+\.\d+)$/)
  if (mapped) return mapped[1]
  const [head, tail] = ip.toLowerCase().split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const groups = tail === undefined ? left : [...left, ...Array(8 - left.length - right.length).fill('0'), ...right]
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':')}::/64`
}

const today = () => new Date().toISOString().slice(0, 10)

async function sha256(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// Over the limit returns false. Check and count are one statement so two racing writes can't both pass.
async function countWrite(db: Db, ip: string | null) {
  const day = today()
  await db.prepare('INSERT OR IGNORE INTO salts (day, salt) VALUES (?, ?)').bind(day, crypto.randomUUID()).run()
  const row = await db.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first<{ salt: string }>()
  const hash = await sha256(row!.salt + addressKey(ip))
  const { n } = (await db
    .prepare('INSERT INTO ip_writes (day, ip_hash, n) VALUES (?, ?, 1) ON CONFLICT (day, ip_hash) DO UPDATE SET n = n + 1 RETURNING n')
    .bind(day, hash)
    .first<{ n: number }>())!
  return n <= DAILY_WRITES
}

async function counts(db: Db, slug: string) {
  const { results } = await db
    .prepare('SELECT emoji, n FROM counts WHERE slug = ? AND n > 0')
    .bind(slug)
    .all<{ emoji: string; n: number }>()
  return Object.fromEntries(results.map((r) => [r.emoji, r.n]))
}

function respond(env: Env, origin: string | null, status: number, body?: unknown, extra: Record<string, string> = {}) {
  const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin', ...extra })
  const allowed = env.ALLOWED_ORIGIN.split(',').map((o) => o.trim())
  if (origin && allowed.includes(origin)) headers.set('Access-Control-Allow-Origin', origin)
  if (body === undefined) return new Response(null, { status, headers })
  headers.set('Content-Type', 'application/json')
  return new Response(JSON.stringify(body), { status, headers })
}

async function handle(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin')
  const reply = (status: number, body?: unknown) => respond(env, origin, status, body)

  if (request.method === 'OPTIONS') {
    return respond(env, origin, 204, undefined, {
      'Access-Control-Allow-Methods': 'GET, PUT, DELETE',
      'Access-Control-Allow-Headers': 'X-Reader',
      'Access-Control-Max-Age': '7200',
    })
  }

  const parts = new URL(request.url).pathname.split('/').filter(Boolean)
  if (parts[0] !== 'reactions') return reply(404, { error: 'not found' })
  const [, slug, emoji] = parts

  if (request.method === 'GET' && parts.length === 2) {
    if (!SLUG.test(slug)) return reply(404, { error: 'not found' })
    return reply(200, { counts: await counts(env.DB, slug) })
  }

  const isWrite = request.method === 'PUT' || request.method === 'DELETE'
  if (!isWrite || parts.length !== 3 || !SLUG.test(slug) || !EMOJI.includes(emoji)) return reply(404, { error: 'not found' })

  const reader = request.headers.get('X-Reader') ?? ''
  if (!READER.test(reader)) return reply(400, { error: 'bad reader' })

  if (request.method === 'PUT' && env.FEED_URL) {
    const published = await isPublished(slug, env.FEED_URL)
    if (published === null) return reply(503, { error: 'feed unavailable' })
    if (!published) return reply(404, { error: 'not found' })
  }

  if (!(await countWrite(env.DB, request.headers.get('CF-Connecting-IP')))) return reply(429, { error: 'too many writes' })

  if (request.method === 'PUT') {
    await env.DB.prepare('INSERT OR IGNORE INTO reactions (slug, emoji, reader, created_at) VALUES (?, ?, ?, ?)')
      .bind(slug, emoji, reader, Date.now())
      .run()
  } else {
    await env.DB.prepare('DELETE FROM reactions WHERE slug = ? AND emoji = ? AND reader = ?').bind(slug, emoji, reader).run()
  }
  return reply(200, { counts: await counts(env.DB, slug) })
}

export default {
  fetch: handle,
  async scheduled(_event: unknown, env: Env) {
    const day = today()
    await env.DB.prepare('DELETE FROM ip_writes WHERE day < ?').bind(day).run()
    await env.DB.prepare('DELETE FROM salts WHERE day < ?').bind(day).run()
  },
}
```

- [ ] **Step 5: Run the tests, see them pass**

Run: `pnpm vitest run workers/reactions`
Expected: PASS, all tests. If Vitest cannot resolve `node:sqlite`, add `server: { deps: { external: [/^node:/] } }` under `test` in `vite.config.ts` rather than changing the test.

- [ ] **Step 6: Commit**

```bash
git add workers/reactions/migrations workers/reactions/src
git commit -s -m "Add the reactions Worker: counts per post, idempotent writes, feed check, daily rate limit"
```

---

### Task 3: Worker package, config and local run

**Files:**
- Create: `workers/reactions/package.json`, `workers/reactions/tsconfig.json`, `workers/reactions/cloudflare.config.ts`, `workers/reactions/.gitignore`
- Modify: `.env.development.local` (gitignored, local only)

**Interfaces:**
- Consumes: `workers/reactions/src/index.ts` default export (Task 2).
- Produces: a local API at `http://localhost:8787` for Task 6's browser pass.

The package installs with npm, not pnpm. The repo root has a `pnpm-workspace.yaml` without a `packages` list, so pnpm run inside `workers/reactions/` resolves the root as its workspace. npm ignores it, runs `workerd`'s install script by default, and keeps the site's install untouched. (This replaces the spec's "workerd in allowed builds" line, which assumed pnpm.)

- [ ] **Step 1: Write the package files**

`workers/reactions/package.json`:

```json
{
  "name": "khimani-reactions",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "cf dev --port 8787",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {}
}
```

Then from `workers/reactions/`: `npm install --save-dev cf @cloudflare/vite-plugin vite typescript`. Commit the resulting `package-lock.json`.

`workers/reactions/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2023", "DOM"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "allowImportingTsExtensions": true
  },
  "include": ["src/index.ts", "cloudflare.config.ts"]
}
```

`workers/reactions/cloudflare.config.ts`:

```ts
import { bindings, defineConfig, triggers } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig(({ mode }) => {
  const local = mode === 'development'
  return {
    worker: {
      name: 'khimani-reactions',
      entrypoint,
      compatibilityDate: '2026-12-01',
      domains: ['api.khimani.dev'],
      workersDev: false,
      triggers: [triggers.scheduled({ schedule: '15 0 * * *' })],
      env: {
        DB: bindings.d1({ name: 'khimani-reactions' }),
        ALLOWED_ORIGIN: bindings.text(local ? 'http://localhost:5173' : 'https://khimani.dev'),
        // Local dev has no feed (scripts/postbuild.mjs writes it), so the Worker skips the slug check.
        FEED_URL: bindings.text(local ? '' : 'https://khimani.dev/feed.xml'),
      },
    },
  }
})
```

`FEED_URL` is the empty string locally, which `if (request.method === 'PUT' && env.FEED_URL)` treats as unset.

`workers/reactions/.gitignore`:

```
node_modules/
.cloudflare/
dist/
```

- [ ] **Step 2: Typecheck**

Run (from `workers/reactions/`): `npm run typecheck`
Expected: no errors. If `cf/config` types reject a key, check `cf schema` / the config page (https://developers.cloudflare.com/cf/projects/cloudflare-config/index.md) for the current name, fix, rerun.

- [ ] **Step 3: Apply the migration locally and run the Worker**

From `workers/reactions/`:

```bash
npx cf d1 migrations apply khimani-reactions --local --dir migrations
npm run dev
```

If `migrations apply --local` wants an ID instead of the name, use the binding's local ID that `cf d1 list --local` prints. Run `npm run dev` with `run_in_background`, then:

```bash
curl -si -X OPTIONS http://localhost:8787/reactions/x/heart -H 'Origin: http://localhost:5173' | head -12
curl -s -X PUT http://localhost:8787/reactions/x/heart -H 'X-Reader: 0b0e7d6c-6f1e-4c55-9d2f-0f6c3c0f9a01'
curl -s http://localhost:8787/reactions/x
```

Expected: 204 with the CORS headers; `{"counts":{"heart":1}}` twice.

- [ ] **Step 4: Point the site at it**

Add `VITE_REACTIONS_API=http://localhost:8787` to `.env.development.local` (gitignored; append with the Edit tool, keep existing lines).

- [ ] **Step 5: Commit**

```bash
git add workers/reactions/package.json workers/reactions/package-lock.json workers/reactions/tsconfig.json workers/reactions/cloudflare.config.ts workers/reactions/.gitignore
git commit -s -m "Add the reactions Worker package and cf config for api.khimani.dev"
```

---

### Task 4: Client module

**Files:**
- Create: `src/lib/reactions.ts`
- Test: `src/lib/reactions.test.ts`
- Modify: `package.json` (add `lottie-web` as a direct dependency)

**Interfaces:**
- Produces:
  - `EMOJI: readonly EmojiName[]`, `type EmojiName`
  - `type Counts = Partial<Record<EmojiName, number>>`
  - `topReactions(counts: Counts, k: number): { emoji: EmojiName; n: number }[]`
  - `totalReactions(counts: Counts): number`
  - `readerId(): string`, `ownReactions(slug: string): Set<EmojiName>`, `saveOwnReactions(slug: string, set: Set<EmojiName>): void`
  - `loadCounts(slug: string): Promise<Counts | null>`
  - `sendReaction(slug: string, emoji: EmojiName, add: boolean): Promise<Counts>` (throws on non-2xx)
  - `createWriteQueue(send: (emoji, add) => Promise<Counts>, on: { settled(counts: Counts): void; failed(emoji: EmojiName, add: boolean): void }): (emoji: EmojiName, add: boolean) => void`

`lottie-web` already ships through `react-useanimations` at 5.13.0, but pnpm's strict layout hides it from `src`. Adding it directly at the same version adds no new package.

- [ ] **Step 1: Add the dependency**

Run: `pnpm add lottie-web@5.13.0`
Expected: `package.json` gains `"lottie-web": "5.13.0"`; `pnpm-lock.yaml` gains an importer entry and no new package.

- [ ] **Step 2: Write the failing tests**

`src/lib/reactions.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMOJI as WORKER_EMOJI } from '../../workers/reactions/src/index'
import {
  EMOJI,
  createWriteQueue,
  loadCounts,
  ownReactions,
  readerId,
  saveOwnReactions,
  topReactions,
  totalReactions,
  type Counts,
  type EmojiName,
} from './reactions'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('keeps the same 13 names, in the same order, as the Worker', () => {
  expect([...EMOJI]).toEqual(WORKER_EMOJI)
})

describe('topReactions', () => {
  it('orders by count and breaks ties by grid order', () => {
    const counts: Counts = { party: 3, heart: 3, fire: 5, clap: 1 }
    expect(topReactions(counts, 3)).toEqual([
      { emoji: 'fire', n: 5 },
      { emoji: 'heart', n: 3 },
      { emoji: 'party', n: 3 },
    ])
  })

  it('leaves out zero counts', () => {
    expect(topReactions({ heart: 0, joy: 2 }, 3)).toEqual([{ emoji: 'joy', n: 2 }])
  })

  it('totals every count', () => {
    expect(totalReactions({ heart: 2, joy: 3 })).toBe(5)
  })
})

describe('reader storage', () => {
  const memoryStorage = () => {
    const data = new Map<string, string>()
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
  }

  it('creates one lowercase UUID and keeps it', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    const id = readerId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(readerId()).toBe(id)
  })

  it('remembers the reader’s own reactions per slug', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    saveOwnReactions('a', new Set<EmojiName>(['heart', 'fire']))
    expect(ownReactions('a')).toEqual(new Set(['heart', 'fire']))
    expect(ownReactions('b')).toEqual(new Set())
  })

  it('falls back to memory when storage throws', () => {
    const throwing = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } }
    vi.stubGlobal('localStorage', throwing)
    const id = readerId()
    expect(readerId()).toBe(id)
    saveOwnReactions('a', new Set<EmojiName>(['joy']))
    expect(ownReactions('a')).toEqual(new Set(['joy']))
  })
})

describe('loadCounts', () => {
  it('resolves null on a network error', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch')
    })
    expect(await loadCounts('x')).toBeNull()
  })

  it('resolves null on a non-2xx', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 503 }))
    expect(await loadCounts('x')).toBeNull()
  })

  it('drops names the client does not know', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ counts: { heart: 2, poop: 9 } }))
    expect(await loadCounts('x')).toEqual({ heart: 2 })
  })
})

describe('createWriteQueue', () => {
  const deferred = () => {
    let resolve!: (c: Counts) => void
    let reject!: (e: Error) => void
    const promise = new Promise<Counts>((res, rej) => ((resolve = res), (reject = rej)))
    return { promise, resolve, reject }
  }
  const flush = () => new Promise((r) => setTimeout(r, 0))

  it('sends one write at a time and applies counts only when the queue is empty', async () => {
    const calls: [EmojiName, boolean, ReturnType<typeof deferred>][] = []
    const send = vi.fn((emoji: EmojiName, add: boolean) => {
      const d = deferred()
      calls.push([emoji, add, d])
      return d.promise
    })
    const settled = vi.fn()
    const enqueue = createWriteQueue(send, { settled, failed: vi.fn() })

    enqueue('heart', true)
    enqueue('heart', false)
    await flush()
    expect(send).toHaveBeenCalledTimes(1)

    calls[0][2].resolve({ heart: 1 })
    await flush()
    expect(send).toHaveBeenCalledTimes(2)
    expect(calls[1].slice(0, 2)).toEqual(['heart', false])
    expect(settled).not.toHaveBeenCalled()

    calls[1][2].resolve({})
    await flush()
    expect(settled).toHaveBeenCalledOnce()
    expect(settled).toHaveBeenCalledWith({})
  })

  it('reports a failed write and carries on with the next', async () => {
    const send = vi
      .fn<(e: EmojiName, a: boolean) => Promise<Counts>>()
      .mockRejectedValueOnce(new Error('500'))
      .mockResolvedValueOnce({ joy: 1 })
    const failed = vi.fn()
    const settled = vi.fn()
    const enqueue = createWriteQueue(send, { settled, failed })
    enqueue('fire', true)
    enqueue('joy', true)
    await flush()
    await flush()
    expect(failed).toHaveBeenCalledWith('fire', true)
    expect(settled).toHaveBeenCalledWith({ joy: 1 })
  })
})
```

- [ ] **Step 3: Run them, see them fail**

Run: `pnpm vitest run src/lib/reactions.test.ts`
Expected: FAIL, `Cannot find module './reactions'`.

- [ ] **Step 4: Write the module**

`src/lib/reactions.ts`:

```ts
// Grid order, chosen by the owner. The names are the API's values: renaming one is a data
// migration in workers/reactions, and reactions.test.ts checks both lists match.
export const EMOJI = ['clap', 'heart', 'mindblown', 'joy', 'sob', 'sparkles', 'dancer', 'wilted', 'thinking', 'skull', 'moai', 'fire', 'party'] as const
export type EmojiName = (typeof EMOJI)[number]
export type Counts = Partial<Record<EmojiName, number>>

const API = import.meta.env.VITE_REACTIONS_API ?? 'https://api.khimani.dev'
const READER_KEY = 'reactions:reader'
const OWN_KEY = (slug: string) => `reactions:own:${slug}`

export function topReactions(counts: Counts, k: number) {
  return EMOJI.map((emoji) => ({ emoji, n: counts[emoji] ?? 0 }))
    .filter((r) => r.n > 0)
    .sort((a, b) => b.n - a.n) // stable sort keeps grid order on ties
    .slice(0, k)
}

export const totalReactions = (counts: Counts) => Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0)

// Blocked storage (Safari private mode, strict settings) throws; the session then keeps its
// state in memory, the same way accessibility-panel.tsx treats its prefs.
const memory = new Map<string, string>()
function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return memory.get(key) ?? null
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    memory.set(key, value)
  }
}

export function readerId() {
  const existing = read(READER_KEY)
  if (existing) return existing
  const id = crypto.randomUUID()
  write(READER_KEY, id)
  return id
}

export function ownReactions(slug: string): Set<EmojiName> {
  try {
    const parsed: unknown = JSON.parse(read(OWN_KEY(slug)) ?? '[]')
    return new Set(Array.isArray(parsed) ? parsed.filter((e): e is EmojiName => EMOJI.includes(e)) : [])
  } catch {
    return new Set()
  }
}

export const saveOwnReactions = (slug: string, own: Set<EmojiName>) => write(OWN_KEY(slug), JSON.stringify([...own]))

function known(counts: Record<string, number>): Counts {
  return Object.fromEntries(Object.entries(counts).filter(([e]) => (EMOJI as readonly string[]).includes(e)))
}

// No custom header: a simple CORS request, so a view costs one Worker request and no preflight.
export async function loadCounts(slug: string): Promise<Counts | null> {
  try {
    const res = await fetch(`${API}/reactions/${slug}`)
    if (!res.ok) return null
    return known(((await res.json()) as { counts: Record<string, number> }).counts)
  } catch {
    return null
  }
}

export async function sendReaction(slug: string, emoji: EmojiName, add: boolean): Promise<Counts> {
  const res = await fetch(`${API}/reactions/${slug}/${emoji}`, {
    method: add ? 'PUT' : 'DELETE',
    headers: { 'X-Reader': readerId() },
  })
  if (!res.ok) throw new Error(`reaction ${res.status}`)
  return known(((await res.json()) as { counts: Record<string, number> }).counts)
}

// One write in flight per post. Server counts are applied only once the queue drains, so a
// late response to an earlier write never overwrites the optimistic state of a later one.
export function createWriteQueue(
  send: (emoji: EmojiName, add: boolean) => Promise<Counts>,
  on: { settled: (counts: Counts) => void; failed: (emoji: EmojiName, add: boolean) => void },
) {
  let tail: Promise<void> = Promise.resolve()
  let pending = 0
  return (emoji: EmojiName, add: boolean) => {
    pending++
    tail = tail.then(async () => {
      let counts: Counts | null = null
      try {
        counts = await send(emoji, add)
      } catch {
        on.failed(emoji, add)
      }
      pending--
      if (pending === 0 && counts) on.settled(counts)
    })
  }
}
```

- [ ] **Step 5: Run the tests, see them pass**

Run: `pnpm vitest run src/lib/reactions.test.ts`
Expected: PASS.

- [ ] **Step 6: Typecheck and commit**

Run: `pnpm exec tsc --noEmit`
Expected: no errors. (`import.meta.env.VITE_REACTIONS_API` is typed `string | undefined` by `vite/client`; if not, add `VITE_REACTIONS_API?: string` to `src/vite-env.d.ts`'s `ImportMetaEnv`.)

```bash
git add src/lib/reactions.ts src/lib/reactions.test.ts package.json pnpm-lock.yaml
git commit -s -m "Add the reactions client: ordering, reader storage, serial write queue"
```

---

### Task 5: The pill component and its strings

**Files:**
- Create: `src/components/reactions-pill.tsx`
- Modify: `src/i18n/locales/en.json` (+ five catalogs and `src/i18n/translations.lock.json` via the translate script)

**Interfaces:**
- Consumes: everything Task 4 produces; `prefersReducedMotion` from `src/lib/motion.ts`; `useHydrated` from `src/lib/use-hydrated.ts`; `slab` from `src/components/surfaces.ts`.
- Produces: `export function ReactionsPill({ slug, lift }: { slug: string; lift: number }): JSX.Element | null`. `lift` is extra bottom offset in px (listen bar, bespoke pages).

Behaviour is checked in the browser in Task 6; this repo's Vitest has no DOM, so the component's logic that can break silently already lives in Task 4's tested module.

- [ ] **Step 1: Add the strings to `en.json`**

Add next to the other `blog.*` keys:

```json
  "reactions.pill": "Reactions: {{count}}",
  "reactions.group": "React to this post",
  "reactions.item": "{{name}}, {{count}}",
  "reactions.failed": "Couldn't save that, try again",
  "reactions.credit": "Animated emoji: <0>Noto</0> by Google, <1>CC BY 4.0</1>, resized",
  "reactions.privacy": "Reacting stores a random ID on this device. To limit spam, a scrambled form of your IP address is kept for up to a day, and in backups for a week.",
  "reactions.name.clap": "Clap",
  "reactions.name.heart": "Heart",
  "reactions.name.mindblown": "Mind blown",
  "reactions.name.joy": "Tears of joy",
  "reactions.name.sob": "Sobbing",
  "reactions.name.sparkles": "Sparkles",
  "reactions.name.dancer": "Dancer",
  "reactions.name.wilted": "Wilted flower",
  "reactions.name.thinking": "Thinking",
  "reactions.name.skull": "Skull",
  "reactions.name.moai": "Moai",
  "reactions.name.fire": "Fire",
  "reactions.name.party": "Party popper",
```

- [ ] **Step 2: Write the component**

`src/components/reactions-pill.tsx`:

```tsx
import { useEffect, useId, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { prefersReducedMotion } from '../lib/motion'
import { useHydrated } from '../lib/use-hydrated'
import {
  EMOJI,
  createWriteQueue,
  loadCounts,
  ownReactions,
  saveOwnReactions,
  sendReaction,
  topReactions,
  totalReactions,
  type Counts,
  type EmojiName,
} from '../lib/reactions'
import { slab } from './surfaces'

const src = (name: EmojiName, ext: 'png' | 'json') => `/assets/reactions/${name}.${ext}`

// Lottie code and each animation load on the first play, never for a reader who doesn't touch the pill.
const animations = new Map<EmojiName, Promise<unknown>>()
const animationData = (name: EmojiName) => {
  if (!animations.has(name)) animations.set(name, fetch(src(name, 'json')).then((r) => r.json()))
  return animations.get(name)!
}

function Emoji({ name, play, size }: { name: EmojiName; play: number; size: number }) {
  const box = useRef<HTMLSpanElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!play || prefersReducedMotion() || !box.current) return
    let live = true
    let anim: { destroy(): void; addEventListener(e: string, f: () => void): void } | undefined
    Promise.all([import('lottie-web/build/player/lottie_light'), animationData(name)]).then(([{ default: lottie }, data]) => {
      if (!live || !box.current) return
      setPlaying(true)
      anim = lottie.loadAnimation({ container: box.current, renderer: 'svg', loop: false, autoplay: true, animationData: data })
      anim.addEventListener('complete', () => {
        anim?.destroy()
        anim = undefined
        if (live) setPlaying(false)
      })
    })
    return () => {
      live = false
      anim?.destroy()
    }
  }, [play, name])

  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <img src={src(name, 'png')} alt="" width={size} height={size} className={playing ? 'invisible' : ''} draggable={false} />
      <span ref={box} aria-hidden className="absolute inset-0" />
    </span>
  )
}

export function ReactionsPill({ slug, lift }: { slug: string; lift: number }) {
  const { t } = useTranslation()
  const hydrated = useHydrated()
  const [counts, setCounts] = useState<Counts | null>(null)
  const [own, setOwn] = useState<Set<EmojiName>>(new Set())
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  // A per-emoji play counter: bumping it replays that emoji once.
  const [plays, setPlays] = useState<Partial<Record<EmojiName, number>>>({})
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const queue = useRef<ReturnType<typeof createWriteQueue> | null>(null)

  useEffect(() => {
    let live = true
    setOwn(ownReactions(slug))
    loadCounts(slug).then((c) => live && setCounts(c))
    queue.current = createWriteQueue((emoji, add) => sendReaction(slug, emoji, add), {
      settled: (c) => live && setCounts(c),
      failed: (emoji, add) => {
        if (!live) return
        setFailed(true)
        setCounts((c) => c && { ...c, [emoji]: Math.max(0, (c[emoji] ?? 0) + (add ? -1 : 1)) })
        setOwn((o) => {
          const next = new Set(o)
          if (add) next.delete(emoji)
          else next.add(emoji)
          saveOwnReactions(slug, next)
          return next
        })
      },
    })
    return () => {
      live = false
    }
  }, [slug])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (panel.current?.contains(target) || button.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (!hydrated || !counts) return null

  const play = (emoji: EmojiName) => setPlays((p) => ({ ...p, [emoji]: (p[emoji] ?? 0) + 1 }))
  const toggle = (emoji: EmojiName) => {
    const add = !own.has(emoji)
    const next = new Set(own)
    if (add) next.add(emoji)
    else next.delete(emoji)
    setOwn(next)
    saveOwnReactions(slug, next)
    setCounts({ ...counts, [emoji]: Math.max(0, (counts[emoji] ?? 0) + (add ? 1 : -1)) })
    setFailed(false)
    if (add) play(emoji)
    queue.current?.(emoji, add)
  }

  const total = totalReactions(counts)
  const top = topReactions(counts, 3)

  return (
    // Zero-height sticky wrapper in the page flow: floats while the article is on screen,
    // rests at its end, and keeps tab order article, pill, footer.
    <div
      className="pointer-events-none sticky z-30 h-0 bottom-[calc(5.25rem+var(--reactions-lift))] sm:bottom-[calc(1.5rem+var(--reactions-lift))] animate-[fade-in_300ms_ease-out] motion-reduce:animate-none"
      style={{ '--reactions-lift': `${lift}px` } as React.CSSProperties}
    >
      <div className="pointer-events-auto absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
        {open && (
          <div
            ref={panel}
            id={panelId}
            role="group"
            aria-label={t('reactions.group')}
            className={`order-first max-h-[min(26rem,60vh)] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto p-3 ${slab}`}
          >
            <div className="grid grid-cols-5 gap-1">
              {EMOJI.map((emoji) => {
                const mine = own.has(emoji)
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-pressed={mine}
                    aria-label={t('reactions.item', { name: t(`reactions.name.${emoji}`), count: counts[emoji] ?? 0 })}
                    onClick={() => toggle(emoji)}
                    onPointerEnter={() => play(emoji)}
                    onFocus={() => play(emoji)}
                    className={`relative flex min-h-11 min-w-11 flex-col items-center justify-center rounded-md py-1 text-xs tabular-nums ${mine ? 'ring-2 ring-gold' : ''} hover:bg-charcoal/5 dark:hover:bg-bone/10`}
                  >
                    <Emoji name={emoji} play={plays[emoji] ?? 0} size={28} />
                    <span>{counts[emoji] ?? 0}</span>
                    {mine && <span aria-hidden className="absolute bottom-0.5 size-1 rounded-full bg-charcoal dark:bg-bone" />}
                  </button>
                )
              })}
            </div>
            {failed && <p className="mt-2 text-xs">{t('reactions.failed')}</p>}
            <p className="mt-3 text-[0.7rem] leading-snug opacity-70">
              <Trans
                i18nKey="reactions.credit"
                components={[
                  <a href="https://googlefonts.github.io/noto-emoji-animation/" className="underline" />,
                  <a href="https://creativecommons.org/licenses/by/4.0/legalcode" className="underline" />,
                ]}
              />{' '}
              {t('reactions.privacy')}
            </p>
          </div>
        )}
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t('reactions.pill', { count: total })}
          onClick={() => setOpen((o) => !o)}
          className={`flex min-h-11 items-center gap-2 px-3 text-sm tabular-nums ${slab}`}
        >
          {total === 0 ? (
            <Emoji name="heart" play={0} size={22} />
          ) : (
            top.map((r, i) => (
              // Below sm only the top emoji shows, so the pill fits between the corner buttons at 320px.
              <span key={r.emoji} className={`items-center gap-1 ${i === 0 ? 'flex' : 'hidden sm:flex'}`}>
                <Emoji name={r.emoji} play={plays[r.emoji] ?? 0} size={22} />
                <span className="hidden sm:inline">{r.n}</span>
              </span>
            ))
          )}
          {total > 0 && <span className="border-l border-current/20 pl-2">{total}</span>}
        </button>
        <p role="status" aria-live="polite" className="sr-only">
          {failed ? t('reactions.failed') : ''}
        </p>
      </div>
    </div>
  )
}
```

Check before moving on, and adapt to what exists rather than inventing:
- `ring-gold`, `bg-charcoal`, `bg-bone`: confirm these color names exist (`grep -n "gold\|--color" src/styles/*.css | head`). Use the project's gold token.
- `fade-in` keyframes: `grep -rn "@keyframes fade" src/styles`. If none exists, drop the `animate-[…]` classes and add a `transition-opacity` fade with a mounted flag instead.
- The `React.CSSProperties` cast needs `import type { CSSProperties } from 'react'`; use that instead of the `React.` namespace.
- `lottie-web/build/player/lottie_light` types: if TS can't find a declaration, import `'lottie-web/build/player/lottie_light.js'` or add `declare module 'lottie-web/build/player/lottie_light' { export { default } from 'lottie-web' }` to `src/vite-env.d.ts`.

- [ ] **Step 3: Translate the strings**

Run: `pnpm i18n:translate`
Expected: five catalogs and `src/i18n/translations.lock.json` updated. Then `pnpm vitest run src/i18n` passes (`catalogs.test.ts` fails if a locale lacks a key). Read the `reactions.credit` value in each catalog: the `<0>` and `<1>` tags must survive translation; fix by hand if not.

- [ ] **Step 4: Typecheck and commit**

Run: `pnpm exec tsc --noEmit`
Expected: no errors.

```bash
git add src/components/reactions-pill.tsx src/i18n/locales src/i18n/translations.lock.json
git commit -s -m "Add the reactions pill: top three and total, 13-emoji grid, Lottie on hover and react"
```

---

### Task 6: Mount on posts, hydration guard, browser pass

**Files:**
- Modify: `src/routes/blog/post.tsx` (the `BlogPost` fragment at lines ~69-76, a new `PostReactions` beside `PostNarration`, a `REACTIONS_PLACEMENT` table beside `POST_HERO`)
- Modify: `src/components/client-rails.test.tsx` (add the pill to `rails`)
- Create (temporary, not committed): a dev fixture post with `audio:` front matter

**Interfaces:**
- Consumes: `ReactionsPill` (Task 5), local Worker (Task 3).

- [ ] **Step 1: Add the pill to the hydration guard, see it pass**

In `src/components/client-rails.test.tsx`, import `ReactionsPill` from `'./reactions-pill'` and add to `rails`:

```tsx
  ['ReactionsPill', <ReactionsPill slug="x" lift={0} />],
```

Run: `pnpm vitest run src/components/client-rails.test.tsx`
Expected: PASS (both renders are empty: `useHydrated()` is false on the server path).

- [ ] **Step 2: Mount it**

In `src/routes/blog/post.tsx`, import `ReactionsPill`, add the table under `POST_HERO`:

```tsx
// Extra bottom offset (px) for pages whose own controls use the bottom centre, or 'hidden'.
// Filled in from the browser pass.
const REACTIONS_PLACEMENT: Record<string, number | 'hidden'> = {}

// Clears the listen bar's open state (waveform shown) so the pill doesn't jump when it opens.
const LISTEN_BAR_LIFT = 102
```

Change `BlogPost` to render `<PostReactions />` after `<PostBody />`:

```tsx
export default function BlogPost() {
  return (
    <>
      <PostBody />
      <PostReactions />
      <PostNarration />
    </>
  )
}
```

And add, below `PostNarration`:

```tsx
function PostReactions() {
  const { slug } = useParams()
  const locale = useLocale()
  const post = slug ? use(getPost(slug, locale.code)) : undefined
  if (!post || post.draft) return null
  const placement = REACTIONS_PLACEMENT[post.slug] ?? 0
  if (placement === 'hidden') return null
  const narrated = Boolean(post.audio) && post.contentLocale === 'en'
  return <ReactionsPill key={post.slug} slug={post.slug} lift={placement + (narrated ? LISTEN_BAR_LIFT : 0)} />
}
```

`post.draft` hides it in dev on draft posts; to test the pill on a draft, use the fixture post with `draft` unset (Step 4).

- [ ] **Step 3: Full test run and typecheck**

Run: `pnpm test && pnpm exec tsc --noEmit`
Expected: all pass.

- [ ] **Step 4: Browser pass**

With the local Worker (Task 3) and `pnpm dev` both running in the background, use the owner's Chrome through chrome-devtools in the one existing tab (reuse it, never open a new one). Create a temporary fixture `src/content/blog/reactions-fixture.md` copied from a short published post, with `audio:` set to an existing narration MP3 if one is in `public/` (else any short MP3) and no `draft` flag. Delete it before committing.

At 1280 and 390 wide, light and dark, and at the accessibility panel's A++ font size, take screenshots and look at:

- The generic post page: pill floats at bottom centre while reading, rests at the article's end, scrolls away; at 390 it sits above the corner buttons.
- Open the grid: 13 emoji, counts, credit + privacy text; scrolls on a short viewport (`emulate` 390x500).
- Hover / focus plays an animation once and returns to the still (record with `screencast_start` and watch it, per the owner's rule on animated review); with the accessibility panel's Reduced motion on, nothing plays and the Network panel shows no `lottie` or `.json` reaction request.
- Tap to react: count bumps, gold ring + ink dot; tap again removes. Stop the local Worker and tap: the count reverts and the failure line shows.
- Keyboard: Tab from the last link in the article lands on the pill; Enter opens; Escape closes and returns focus to the pill.
- Fixture post with narration: open the listen bar's waveform; the pill sits above it with no overlap at 390 and 1280. Adjust `LISTEN_BAR_LIFT` if needed.
- Every bespoke branch in `post.tsx` (the spatial post's chapters pill, the portal post's progress strip, the meaning, millennium, text-tone, hello-world, vibe, continuity, openjev, plan-a, grid and paper pages): note any collision and set a `REACTIONS_PLACEMENT` entry (an offset in px, or `'hidden'` for full-viewport stages). Confirm sticky still works under `.page-enter` on each.

Send the screenshots to the owner (SendUserFile) for the placement calls on bespoke pages; they decide `'hidden'` vs an offset.

- [ ] **Step 5: Commit**

```bash
rm src/content/blog/reactions-fixture.md
git add src/routes/blog/post.tsx src/components/client-rails.test.tsx
git commit -s -m "Show the reactions pill on every published post, with per-page placement"
```

---

### Task 7: Deploy (owner present; needs the khimani.dev zone active)

**Precondition:** `dig +short NS khimani.dev` returns Cloudflare nameservers, and `cf zones get 64dd3936a948e2acd88f3de528891f73` reports `"status": "active"`. As of 2026-12-16 00:50 the nameservers were still `ns63/ns64.domaincontrol.com`: the owner has to switch them at GoDaddy to the two Cloudflare nameservers the zone was assigned. Do not deploy before this.

- [ ] **Step 1: Deploy the Worker** (from `workers/reactions/`)

```bash
npx cf deploy
npx cf d1 list            # note the khimani-reactions database ID
npx cf d1 migrations apply <database-id> --dir migrations
```

- [ ] **Step 2: Smoke test against the real database**

```bash
API=https://api.khimani.dev
R=$(uuidgen | tr A-Z a-z)
SLUG=<a published slug from https://khimani.dev/feed.xml>
curl -si -X OPTIONS $API/reactions/$SLUG/heart -H 'Origin: https://khimani.dev' | grep -i access-control
curl -s -X PUT $API/reactions/$SLUG/heart -H "X-Reader: $R"
curl -s -X PUT $API/reactions/$SLUG/heart -H "X-Reader: $R"     # same count
curl -s $API/reactions/$SLUG
curl -s -X DELETE $API/reactions/$SLUG/heart -H "X-Reader: $R"
curl -s -X DELETE $API/reactions/$SLUG/heart -H "X-Reader: $R"  # same count
```

Then check `ip_writes` has today's rows: `npx cf d1 query <database-id> --sql "SELECT day, n FROM ip_writes"`. The IPv6 /64 case is covered by Task 2's tests; a real IPv6 smoke needs an IPv6 client (`curl -6` if the machine has one).

- [ ] **Step 3: WAF rate limiting rule on GET**

Find the command: `cf cli search "create a rate limiting rule for a zone"`, then `cf schema <match>`. Create one rule on zone `64dd3936a948e2acd88f3de528891f73`: expression `http.host eq "api.khimani.dev"`, per IP, 10-second period, block. Preview with `--dry-run` first; pick the request threshold with the owner (spec leaves it open; 30 per 10 s per IP is a reasonable start).

- [ ] **Step 4: Merge the site PR**

Push the branch (`git push origin HEAD:refs/heads/blog-reactions`; the branch has no upstream), open the PR, let CI deploy Pages, then load a live post and react once.

---

## Self-review notes

- Spec coverage: placement, semantics, motion, text, 13 emoji + assets, API table, CORS, identity, queue, validation, abuse limits, storage, privacy sentence, layout/deploy, testing: each maps to Tasks 1-7. Deviations: npm instead of pnpm for the Worker package (Task 3 says why); the dot+ring is on the button, the PNG swap is how "rests as a still PNG" is done.
- Spec says "unknown emoji" without a status; this plan uses 404 (path names nothing that exists).
- The WAF threshold is not in the spec; Task 7 asks the owner.
