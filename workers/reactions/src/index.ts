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
  // Bearer token for the sender routes, a Worker secret. Unset means they all refuse.
  NOTIFY_TOKEN?: string
}

import { isPushEndpoint } from './push-endpoint'

// Grid order. Renaming one is a data migration; src/lib/reactions.ts keeps the same list.
export const EMOJI = ['clap', 'heart', 'mindblown', 'joy', 'sob', 'sparkles', 'dancer', 'wilted', 'thinking', 'skull', 'moai', 'fire', 'party']

const SLUG = /^[a-z0-9-]{1,100}$/
const READER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
// Per address, post and emoji, so reacting across many posts is never refused. A few for a
// shared address or a reader who toggles; fresh X-Reader ids from one address stop here.
const DAILY_ADDS = 3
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

// Over the limit returns false. Check and count are one statement so two racing adds can't both
// pass, and a refused add writes no row: the upsert's WHERE fails and RETURNING yields nothing.
async function countAdd(db: Db, ip: string | null, slug: string, emoji: string, limit = DAILY_ADDS) {
  const day = today()
  await db.prepare('INSERT OR IGNORE INTO salts (day, salt) VALUES (?, ?)').bind(day, crypto.randomUUID()).run()
  const row = await db.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first<{ salt: string }>()
  const hash = await sha256(row!.salt + addressKey(ip))
  const counted = await db
    .prepare(
      `INSERT INTO add_limits (day, ip_hash, slug, emoji, n) VALUES (?, ?, ?, ?, 1)
       ON CONFLICT (day, ip_hash, slug, emoji) DO UPDATE SET n = n + 1 WHERE n < ? RETURNING n`,
    )
    .bind(day, hash, slug, emoji, limit)
    .first<{ n: number }>()
  return counted !== null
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

async function handle(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin')
  const reply = (status: number, body?: unknown) => respond(env, origin, status, body)

  if (request.method === 'OPTIONS') {
    return respond(env, origin, 204, undefined, {
      'Access-Control-Allow-Methods': 'GET, PUT, DELETE',
      'Access-Control-Allow-Headers': 'X-Reader, Content-Type',
      'Access-Control-Max-Age': '7200',
    })
  }

  const parts = new URL(request.url).pathname.split('/').filter(Boolean)
  if (parts[0] === 'push') return handlePush(request, env, parts.slice(1).join('/'), reply)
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

  // A DELETE needs no limit: it only removes the sender's own reaction, and a miss writes no row.
  if (request.method === 'PUT') {
    if (!(await countAdd(env.DB, request.headers.get('CF-Connecting-IP'), slug, emoji))) {
      return reply(429, { error: 'too many reactions' })
    }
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
    await env.DB.prepare('DELETE FROM add_limits WHERE day < ?').bind(day).run()
    await env.DB.prepare('DELETE FROM salts WHERE day < ?').bind(day).run()
  },
}
