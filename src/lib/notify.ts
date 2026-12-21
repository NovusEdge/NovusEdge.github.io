import { localeFromPath, stripLocale } from '../i18n/paths'

// Public by design. public/sw.js carries the same string; notify.test.ts checks they match.
export const VAPID_PUBLIC_KEY = 'BK6843kMVKKk3k24IszVvtDlDcFRYRn5Cs0L8Aj3p0Sj1wsW7awhhu_aDwcW70v0K7miGfU0i8DDuBGgGsAO1Lw'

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

// Reads the subscription fresh: the bell panel can change it between posts.
export async function shouldAskNow(nav: Navigator, win: Window, pathname: string) {
  const support = pushSupport(nav, win)
  if (support !== 'ok') return false
  const sub = await (await nav.serviceWorker.getRegistration('/'))?.pushManager.getSubscription()
  // Runs on every route, so a subscribed reader's weekly re-PUT happens even when
  // the bell panel never mounts; a failed first PUT would otherwise leave no server row.
  if (sub) void syncIfDue(sub.endpoint)
  return shouldAsk({ pathname, support, permission: (win as Window & { Notification: typeof Notification }).Notification.permission, subscribed: !!sub })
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

// A failed locale write must not skip the PUT: without the row the reader gets no pushes at all.
export async function registerSubscription(endpoint: string, pathname: string, now = Date.now()) {
  await rememberLocale(pathname).catch(() => {})
  if (await putEndpoint(endpoint)) localStorage.setItem(SYNCED_KEY, String(now))
}

// The stamp must go too: it would otherwise hold back the retry for a new endpoint whose PUT failed.
export async function removeSubscription(sub: { endpoint: string; unsubscribe: () => Promise<boolean> }) {
  await deleteEndpoint(sub.endpoint)
  await sub.unsubscribe()
  localStorage.removeItem(SYNCED_KEY)
}

// register() resolves while the worker is still installing, and subscribe() rejects until it is active.
export async function registerWorker() {
  await navigator.serviceWorker.register('/sw.js')
  return navigator.serviceWorker.ready
}
