import swSource from '../../public/sw.js?raw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  VAPID_PUBLIC_KEY,
  applicationServerKey,
  isPostPath,
  pushSupport,
  registerSubscription,
  registerWorker,
  removeSubscription,
  shouldAsk,
  shouldAskNow,
  syncIfDue,
} from './notify'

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

describe('shouldAskNow', () => {
  const withSub = (sub: unknown) => nav({ serviceWorker: { getRegistration: async () => ({ pushManager: { getSubscription: async () => sub } }) } })
  const winPerm = (permission: string) => ({ ...win(), Notification: { permission } }) as unknown as Window
  const store = new Map<string, string>()
  const fetchMock = vi.fn()
  beforeEach(() => {
    store.clear()
    fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) })
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(async () => {
    // A subscribed case starts a fire-and-forget sync; let it finish before the stubs go away.
    await new Promise((resolve) => setTimeout(resolve, 0))
    vi.unstubAllGlobals()
  })
  it('asks on a post with no subscription', async () => expect(await shouldAskNow(withSub(null), winPerm('default'), '/blog/a/')).toBe(true))
  it('does not ask once the bell subscribed this browser', async () => expect(await shouldAskNow(withSub({ endpoint: 'https://fcm.googleapis.com/x' }), winPerm('default'), '/blog/a/')).toBe(false))
  it('asks again after the bell turned notifications off', async () => expect(await shouldAskNow(withSub(null), winPerm('granted'), '/blog/a/')).toBe(true))
  it('does not ask when blocked or off a post', async () => {
    expect(await shouldAskNow(withSub(null), winPerm('denied'), '/blog/a/')).toBe(false)
    expect(await shouldAskNow(withSub(null), winPerm('default'), '/blog/')).toBe(false)
  })
  it('re-sends the PUT for a subscribed browser with no stamp, on any route', async () => {
    expect(await shouldAskNow(withSub({ endpoint: 'https://fcm.googleapis.com/x' }), winPerm('granted'), '/about/')).toBe(false)
    await vi.waitFor(() => expect(store.has('notify-synced')).toBe(true))
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
  it('asks when no worker was ever registered', async () => {
    const none = nav({ serviceWorker: { getRegistration: async () => undefined } })
    expect(await shouldAskNow(none, winPerm('default'), '/blog/a/')).toBe(true)
  })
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
    expect(swSource).toContain(`const VAPID_PUBLIC_KEY = '${VAPID_PUBLIC_KEY}'`)
  })
})

describe('syncIfDue', () => {
  const store = new Map<string, string>()
  beforeEach(() => {
    store.clear()
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) })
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
  it('turning off clears the stamp so a new endpoint is not held back', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })))
    store.set('notify-synced', '5')
    const unsubscribe = vi.fn().mockResolvedValue(true)
    await removeSubscription({ endpoint: 'https://fcm.googleapis.com/x', unsubscribe })
    expect(unsubscribe).toHaveBeenCalled()
    expect(store.has('notify-synced')).toBe(false)
  })
  it('still sends the PUT when the locale cache write rejects', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('caches', { open: () => Promise.reject(new Error('blocked')) })
    await registerSubscription('https://fcm.googleapis.com/x', '/blog/a/', 9)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(store.get('notify-synced')).toBe('9')
  })
  it('registerWorker resolves with the active registration, not the installing one', async () => {
    const installing = { active: null }
    const active = { active: {} }
    vi.stubGlobal('navigator', { serviceWorker: { register: vi.fn().mockResolvedValue(installing), ready: Promise.resolve(active) } })
    expect(await registerWorker()).toBe(active)
  })
  it('re-sends after a week', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    store.set('notify-synced', '0')
    await syncIfDue('https://fcm.googleapis.com/x', 7 * 24 * 3600 * 1000 + 1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
