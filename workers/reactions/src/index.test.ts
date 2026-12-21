import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Db, Env } from './index'

const SCHEMA = ['0001_init.sql', '0002_add_limits.sql', '0003_push.sql']
  .map((file) => readFileSync(new URL(`../migrations/${file}`, import.meta.url), 'utf8'))
  .join('\n')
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
let EMOJI: string[]
let env: Env
let raw: DatabaseSync
let feedBody: string
let feedFetches: number

beforeEach(async () => {
  // The slug cache is module state; a fresh module per test keeps tests independent.
  vi.resetModules()
  ;({ default: worker, addressKey, EMOJI } = await import('./index'))
  const fake = fakeD1()
  raw = fake.raw
  env = { DB: fake.db, ALLOWED_ORIGIN: ORIGIN, FEED_URL: FEED, NOTIFY_TOKEN: 'secret-token' }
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
    expect(res.headers.get('Access-Control-Allow-Headers')).toBe('X-Reader, Content-Type')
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
  const put = (path: string, ip = '203.0.113.7', reader: string = crypto.randomUUID()) =>
    req('PUT', `/reactions/${path}`, { reader, ip })
  const putTimes = async (n: number, path: string, ip?: string) => {
    for (let i = 0; i < n; i++) await put(path, ip)
  }

  it('refuses the 4th add of one emoji on one post from one address, and resets the next day', async () => {
    await putTimes(3, 'hello-world/heart')
    expect((await put('hello-world/heart')).status).toBe(429)
    expect(await body(await req('GET', '/reactions/hello-world'))).toEqual({ counts: { heart: 3 } })
    vi.setSystemTime(new Date('2026-12-17T00:00:01Z'))
    expect((await put('hello-world/heart')).status).toBe(200)
  })

  it('never refuses a reader reacting with every emoji across many posts', async () => {
    const slugs = Array.from({ length: 10 }, (_, i) => `post-${i}`)
    feedBody = `<rss>${slugs.map((s) => `<link>https://khimani.dev/blog/${s}/</link>`).join('')}</rss>`
    for (const slug of slugs) {
      for (const emoji of EMOJI) expect((await put(`${slug}/${emoji}`, undefined, READER_A)).status).toBe(200)
    }
  })

  it('writes no row for a refused add', async () => {
    await putTimes(3, 'hello-world/heart')
    const before = raw.prepare('SELECT n FROM add_limits').all()
    await putTimes(5, 'hello-world/heart')
    expect(raw.prepare('SELECT n FROM add_limits').all()).toEqual(before)
    expect(before).toEqual([{ n: 3 }])
  })

  it('does not limit DELETE', async () => {
    await putTimes(3, 'hello-world/heart')
    for (let i = 0; i < 5; i++) {
      expect((await req('DELETE', '/reactions/hello-world/heart', { reader: READER_A })).status).toBe(200)
    }
  })

  it('shares one limit across a /64', async () => {
    await putTimes(3, 'hello-world/heart', '2001:db8:1:2:aaaa::1')
    expect((await put('hello-world/heart', '2001:db8:1:2:bbbb:cccc:dddd:eeee')).status).toBe(429)
    expect((await put('hello-world/heart', '2001:db8:1:3::1')).status).toBe(200)
  })

  it('agrees on one salt when two first writes of a day race', async () => {
    await Promise.all([put('hello-world/heart', undefined, READER_A), put('hello-world/heart', undefined, READER_B)])
    expect(raw.prepare('SELECT count(*) AS c FROM salts').get()).toEqual({ c: 1 })
    expect(raw.prepare('SELECT n FROM add_limits').all()).toEqual([{ n: 2 }])
  })

  it('stores a hash, never the address', async () => {
    await put('hello-world/heart')
    const { ip_hash } = raw.prepare('SELECT ip_hash FROM add_limits').get() as { ip_hash: string }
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
    expect(raw.prepare('SELECT count(*) AS c FROM add_limits').get()).toEqual({ c: 0 })
    expect(raw.prepare('SELECT count(*) AS c FROM salts').get()).toEqual({ c: 0 })
    expect(raw.prepare('SELECT count(*) AS c FROM reactions').get()).toEqual({ c: 1 })
  })
})

const FCM = 'https://fcm.googleapis.com/fcm/send/abc123'

function push(method: string, path: string, opts: { body?: unknown; origin?: string | null; ip?: string; token?: string } = {}) {
  const headers = new Headers({ 'CF-Connecting-IP': opts.ip ?? '203.0.113.7', 'Content-Type': 'application/json' })
  if (opts.origin !== null) headers.set('Origin', opts.origin ?? ORIGIN)
  if (opts.token) headers.set('Authorization', `Bearer ${opts.token}`)
  const init: RequestInit = { method, headers }
  if (opts.body !== undefined && method !== 'GET' && method !== 'HEAD') init.body = JSON.stringify(opts.body)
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
