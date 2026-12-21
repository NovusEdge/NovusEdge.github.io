// Pushes carry no payload: the post comes from the Worker, so the sender needs no
// payload encryption. Every push must end in showNotification, or Safari revokes
// the permission and Chrome shows its own "updated in the background" notice.
const API = 'https://api.khimani.dev'
const VAPID_PUBLIC_KEY = 'BK6843kMVKKk3k24IszVvtDlDcFRYRn5Cs0L8Aj3p0Sj1wsW7awhhu_aDwcW70v0K7miGfU0i8DDuBGgGsAO1Lw'

self.addEventListener('push', (event) => event.waitUntil(show()))

async function show() {
  let post = null
  try {
    const res = await fetch(`${API}/push/current`, { signal: AbortSignal.timeout(3000) })
    if (res.ok) post = await res.json()
  } catch {}
  return self.registration.showNotification(post ? post.title : 'New post on khimani.dev', {
    body: post ? post.description : '',
    icon: '/apple-touch-icon.png',
    // The share card scripts/og-images.mjs writes for every published post; iOS and Firefox ignore image.
    image: post ? `/assets/og/${post.slug}.jpg` : undefined,
    // Tapping the body opens the post too; the button sits beside Chrome's own Unsubscribe so readers see it.
    actions: [{ action: 'read', title: 'Read' }],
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
  // Focus first: a navigate() on a background tab can resolve without the reader seeing it.
  const moved = tab ? await tab.focus().then((focused) => focused.navigate(url)).catch(() => null) : null
  if (moved) return moved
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
