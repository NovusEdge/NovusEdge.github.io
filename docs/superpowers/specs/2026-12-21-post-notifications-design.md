# Post notifications

Readers can get a browser notification when a new post goes up. It costs nothing at any number of subscribers, because Chrome, Firefox and Safari deliver web push through their own push services for free. There is no email and no account. The RSS feed at `/feed.xml` becomes visible as the option for readers who use a feed reader.

Email was ruled out on cost: no free sending service covers 10,000 subscribers and four posts a month (about 40,000 emails). Brevo's free plan stops at 300 emails a day and Mailjet's at 6,000 a month, and Amazon SES ended its free allowance for new accounts in July 2026.

## What the reader sees

### The ask

Three seconds after a blog post opens, a pop-up asks whether to send notifications for new posts. There are two forms:

- **The stoat asks** when the pixel friends are on. The stoat rises from the bottom edge next to the corner wheel, with a square speech bubble in mono type on the screen-centre side.
- **A bubble over the corner wheel** when the pixel friends are off. It grows out of the wheel button in the site's slab style, with a tail pointing at the button.

Both have an X in the top-right corner and one line of text per state:

| State | Wheel bubble | Stoat |
|---|---|---|
| Asking | Ping you for new posts? **[Yes please]** | psst. ping you for new posts? **[ yes ]** |
| Waiting for the browser | Check your browser… | check your browser… |
| Subscribed | Done. See you next post. | nice. see you next post. |
| Blocked | Blocked in your browser settings. | your browser said no. |

The subscribed and blocked states close themselves after 2.5 seconds.

The pop-up appears every time a post opens, unless this browser already has notifications on. "On" means `registration.pushManager.getSubscription()` returns a subscription, checked before the 3-second timer starts. Closing it with the X hides it until the next post opens. Nothing is stored about a dismissal.

The checks run in this order, because on iPhone Safari tabs `Notification` and `PushManager` do not exist and reading them throws:

1. The route is a blog post.
2. Not an iPhone or iPad outside a Home Screen app. The test is `'standalone' in navigator && !navigator.standalone`, or for iPadOS, which reports a Mac user agent, `navigator.maxTouchPoints > 1 && !matchMedia('(display-mode: standalone)').matches` on Safari.
3. `'serviceWorker' in navigator && 'PushManager' in window`.
4. `Notification.permission` is not `denied`, because the yes button could not work. The bell panel explains how to unblock.
5. No existing push subscription.

All of these read browser globals, so the pop-up renders nothing until hydrated, through `useHydrated()` as `CornerMenu` does. Prerendering runs the app in Node.

Reduced motion (`prefersReducedMotion()` in `src/lib/motion.ts`) swaps the spring entrance for a fade. The stoat form follows the pixel friends setting through `usePetPrefs()`.

### Subscribing

When the pop-up or the bell panel appears and checks 2 to 4 pass, the page registers `/sw.js`. The yes button then calls `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })` directly inside the click handler, with no await before it. Safari requires the subscribe call to come straight from the user gesture. `subscribe()` opens the browser's permission prompt itself in every engine, so there is no separate `requestPermission()` call, and the prompt only ever opens from a click. A reader who turned notifications off from the bell already has permission, so their yes subscribes without a prompt.

The cost of registering on appearance is that readers who see the ask and decline still have the small service worker installed. It handles nothing until a push arrives.

After subscribing, the page `PUT`s the endpoint to the Worker and writes its locale prefix to Cache Storage under `/__notify-locale` for `notificationclick` to read. When a page finds an existing subscription, it re-`PUT`s the endpoint at most once a week (timestamp in `localStorage['notify-synced']`), so a wrongly pruned address comes back.

### The bell in the corner wheel

The corner wheel (`src/components/corner-menu.tsx`) gets a bell item on every page. It opens a panel in the same style as the accessibility panel:

- **Not subscribed:** "New posts as notifications" and a **Notify me** button.
- **Subscribed:** "Notifications are on" and a **Turn off** button, which calls `unsubscribe()` and deletes the endpoint from the Worker.
- **Blocked:** "Notifications are blocked for this site. Allow them from the lock icon in the address bar."
- **iPhone or iPad outside the Home Screen:** "On iPhone, tap Share, then Add to Home Screen, and open the site from there."
- **No push support:** "This browser can't show notifications."

Every state ends with an RSS link to `/feed.xml`, using lucide's `Rss` icon. This is where the feed becomes visible.

### Home Screen app

iOS and iPadOS only give push to a Home Screen web app whose manifest sets `display: standalone`. The site has no manifest, so this adds `public/manifest.webmanifest` (name, `start_url: "/"`, `display: "standalone"`, theme colours, and 192 and 512 px icons copied into `public/` from the repo root) and `<link rel="manifest" href="/manifest.webmanifest">` in `index.html`. Chrome and Edge may now offer "Install app". Source: [WebKit, Web Push for Web Apps on iOS and iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).

### The notification

Title: `New post: <title>`. Body: the post's description. Icon: `/apple-touch-icon.png`. Clicking it opens the post in the locale the reader subscribed from. If a tab of the site is open, that tab navigates to the post (`client.navigate(url)`) and takes focus. Otherwise a new window opens. Titles and descriptions stay English, because post metadata in the feed is English.

## How it works

### Service worker

`public/sw.js` handles three events:

- **`push`:** fetches `https://api.khimani.dev/push/current` with `AbortSignal.timeout(3000)` and shows the post it names. Every path ends in `showNotification`: if the fetch fails or times out, it shows "New post on khimani.dev" linking to `/blog/`. Safari revokes the permission of a site whose push shows no notification, and Chrome shows its own "updated in the background" notice.
- **`notificationclick`:** reads `/__notify-locale` from Cache Storage and opens `/<locale>/blog/<slug>/`, or `/blog/<slug>/` for English.
- **`pushsubscriptionchange`:** Firefox can rotate an endpoint. The handler resubscribes and `PUT`s the new endpoint. Without it, the old address is pruned while the browser still reports a subscription, and the reader silently stops getting posts.

Pushes carry no payload, so the sender needs no payload encryption (RFC 8291) and stores no per-browser keys. The service worker gets the post from the Worker, not from `/feed.xml`, because service workers have no `DOMParser`.

The VAPID public key is committed as a constant in `src/lib/notify.ts`. It is public.

### Worker

The reactions Worker in `workers/reactions` gains a `/push` route family on api.khimani.dev. `handle()` branches on `parts[0] === 'push'` before its existing `reactions` check.

| Route | Called by | What it does |
|---|---|---|
| `PUT /push/subscribers` | site, service worker | Body `{ endpoint }`. Stores the endpoint. Idempotent. |
| `DELETE /push/subscribers` | site | Body `{ endpoint }`. Deletes it. |
| `GET /push/current` | service worker | Public. The post being announced: `{ slug, title, description }`, or 404. |
| `GET /push/subscribers?after=<id>` | sender | Pages of 1,000 endpoints ordered by id. |
| `POST /push/prune` | sender | Body `{ endpoints: [...] }`. Deletes them. |
| `GET` and `PUT /push/state` | sender | Reads or replaces `{ announced: [guids], current: { slug, title, description } }`. |

The site routes:

- Reject with 403 when `Origin` is missing or not in `ALLOWED_ORIGIN`. This stops other sites' pages, not scripts.
- Accept an endpoint only if `new URL(endpoint)` has protocol `https:`, no port, no userinfo, length up to 1,024 characters, and a hostname that equals `fcm.googleapis.com` or ends in `.push.services.mozilla.com`, `.notify.windows.com` or `.push.apple.com`. The check uses a suffix match with the leading dot, never `includes`. Apple asks servers to allow every subdomain of `push.apple.com` ([Apple](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers)).
- Limit `PUT` to 10 per IP per day (IPv6 keyed on its /64 through `addressKey`). `countAdd` gains a `limit` parameter, and push writes count under slug `_push`, emoji `write`. `DELETE` is not limited, because it removes at most the sender's own row.

The preflight adds `Content-Type` to `Access-Control-Allow-Headers`, because the JSON bodies make it a non-simple header.

The sender routes require `Authorization: Bearer <NOTIFY_TOKEN>`, compared with `crypto.subtle.timingSafeEqual` on equal-length buffers. `NOTIFY_TOKEN` is a Worker secret, declared and set through the cf CLI.

Migration `0003_push.sql`:

```sql
CREATE TABLE push_subscribers (id INTEGER PRIMARY KEY, endpoint TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);
CREATE TABLE push_state (key TEXT PRIMARY KEY, value TEXT NOT NULL);
```

### Sending

A separate workflow, `.github/workflows/notify.yml`, runs on `workflow_run` of "Deploy to GitHub Pages" with `types: [completed]`, only when its conclusion is `success`. It uses `concurrency: { group: notify, cancel-in-progress: false }`. The deploy workflow cancels in-progress runs on every push, and a cancelled send would otherwise resend to everyone on the next run.

`scripts/notify-subscribers.mjs` uses only Node built-ins:

1. Read the published posts from the checkout with `publishedSlugs()` from `scripts/drafts.mjs` and their frontmatter, the same input `postbuild.mjs` uses for the feed. The deploy has finished, so these posts are live.
2. Read `/push/state`. If there is no state yet, store every current guid as announced and stop, so the first run announces nothing.
3. New posts are the guids not in `announced`. If there are none, stop. If there are several, announce the one with the newest date and mark all of them announced.
4. Write the new state, with `current` set to the chosen post, before the first push. If the run dies halfway, some readers miss the post; none get it twice.
5. Page through `/push/subscribers`. For each endpoint, re-check the host rule above, then `POST` an empty body, 50 requests at a time, with these headers:
   - `Authorization: vapid t=<jwt>, k=<public key>` (RFC 8292). Not the older `WebPush` scheme with `Crypto-Key`.
   - `TTL: 86400`, `Urgency: normal`, `Topic: new-post` (so two sends to an offline device collapse into one), and `Content-Length: 0` with no `Content-Encoding`.
6. Delete endpoints that answered `404` or `410` through `/push/prune`. Do not prune on `403`, which means the VAPID key or token is wrong. If more than half the answers are `403`, fail the job. On `429`, skip that endpoint for this run.

The JWT is ES256: header `{"typ":"JWT","alg":"ES256"}`, claims `aud` = `new URL(endpoint).origin`, `exp` = now plus 12 hours (Apple rejects more than 24), `sub` = `https://khimani.dev`. It is signed with `crypto.sign('sha256', data, { key, dsaEncoding: 'ieee-p1363' })`. Node's default DER encoding produces a signature every push service rejects. One token per push-service origin per run.

GitHub Actions sends rather than the Worker because on the Workers free plan a run can make only 50 outgoing requests and gets 10 ms of CPU.

### Keys and secrets

A one-off script, `scripts/vapid-keygen.mjs`, generates a P-256 key pair. It prints the private key as a JWK (`{kty, crv, d, x, y}`, loaded with `crypto.createPrivateKey({ key, format: 'jwk' })`) and the public key as the base64url 65-byte uncompressed point `0x04 || x || y`.

| Secret | Where |
|---|---|
| `VAPID_PRIVATE_KEY` (JWK JSON) | GitHub Actions |
| `NOTIFY_TOKEN` | GitHub Actions and the Worker |

### Rollout order

The Worker is deployed by hand with the cf CLI, not by CI. The order is:

1. Apply migration 0003 to the remote D1.
2. Set `NOTIFY_TOKEN` on the Worker, and deploy the Worker.
3. Add both GitHub secrets.
4. Merge the site.

The first notify run then stores the existing posts and sends nothing.

## Privacy

The privacy page (`src/routes/privacy/index.tsx`) gets a "Post notifications" section next to "Reactions":

- The Worker stores only the push endpoint. It is a URL issued by the reader's browser vendor and identifies nothing beyond that browser's subscription. Turning the bell off deletes it. An endpoint the push service reports gone is deleted on the next send.
- On the device: a service worker and one Cache Storage entry holding the locale prefix.
- Under "Other services your browser contacts": the push service of the reader's browser (Google, Mozilla, Apple or Microsoft) issues the endpoint and delivers the pushes.
- Rate limiting stores a salted hash of the IP for one day, as for reactions.
- The legal basis is consent (GDPR Art. 6(1)(a)).

## Text and locales

Every string goes into the six locale files in `src/i18n/locales/`. The stoat's lines stay lowercase in every locale that has case.

## Testing

- Worker: in `workers/reactions/src/index.test.ts`, which builds its schema from a hard-coded migration list that must gain 0003. Cases: the Origin check, the endpoint host rule (a lookalike host such as `fcm.googleapis.com.evil.test` is rejected), the daily limit, the preflight headers, bearer auth with a wrong token, paging order, pruning, and `/push/current`.
- Sender: the JWT verifies with the public key as P1363 (a DER signature must fail the test), and the state logic stops on the first run, stops when nothing is new, and announces only the newest of several new posts.
- Pop-up rules: the pure function that decides whether to ask, covering the route, iPhone and iPadOS outside the Home Screen, no support, denied permission and an existing subscription.
- In the browser: subscribe on Chrome and Firefox desktop against the real Worker, run the sender against a test post, and check that the notification arrives and opens the right locale. Safari is checked on a Home Screen install on the owner's iPhone.

## Open risk

Apple confirms that an empty payload is accepted by its push service and that every push must show a notification. No official source confirms that an empty push reaches an iOS service worker. If it does not, the sender encrypts a small payload instead, which means storing each browser's `p256dh` and `auth` keys too. The Safari test in Testing settles this before merge.

## Out of scope

- Email.
- Per-topic or per-tag subscriptions.
- Notifications for edits or translations.
- A count of subscribers on the site.
