# Post notifications

Readers can get a browser notification when a new post goes up. It costs nothing at any number of subscribers, because Chrome, Firefox and Safari deliver web push through their own push services for free. There is no email and no account. The RSS feed at `/feed.xml` becomes visible as the option for readers who use a feed reader.

Email was ruled out on cost: no free sending service covers 10,000 subscribers and four posts a month (about 40,000 emails). Brevo's free plan stops at 300 emails a day and Mailjet's at 6,000 a month, and Amazon SES ended its free allowance for new accounts in July 2026.

## What the reader sees

### The ask

Three seconds after a blog post opens, one pop-up asks whether to send notifications for new posts. There are two forms:

- **The stoat asks** when the pixel friends are on. The stoat rises from the bottom edge next to the corner wheel, with a square speech bubble in mono type on the screen-centre side.
- **A bubble over the corner wheel** when the pixel friends are off. It grows out of the wheel button in the site's slab style, with a tail pointing at the button.

Both have an X in the top-right corner and one line of text per state:

| State | Wheel bubble | Stoat |
|---|---|---|
| Asking | Ping you for new posts? **[Yes please]** | psst. ping you for new posts? **[ yes ]** |
| Waiting for the browser | Check your browser… | check your browser… |
| Subscribed | Done. See you next post. | nice. see you next post. |
| Blocked | Blocked in your browser settings. | your browser said no. |

The yes button calls `Notification.requestPermission()`, so the browser's own prompt only ever opens from a click. Chrome requires a user gesture for that call and quiets the prompt on sites where many people refuse it. Asking first avoids both problems. If permission is already `granted` but there is no subscription (the reader turned it off from the bell), yes subscribes straight away with no browser prompt. The subscribed and blocked states close themselves after 2.5 seconds.

The pop-up appears every time a post opens, unless this browser already has notifications on. "On" means `registration.pushManager.getSubscription()` returns a subscription, checked before the 3-second timer starts. Closing it with the X hides it until the next post opens. Nothing is stored about a dismissal.

It also does not appear when:

- `Notification.permission` is `denied`, because the yes button could not work. The bell panel explains how to unblock.
- The browser has no `PushManager` or service worker support.
- The browser is iPhone or iPad Safari outside a Home Screen web app (`navigator.standalone` is false), where push cannot work.
- The route is anything other than a blog post.

Reduced motion (`prefersReducedMotion()` in `src/lib/motion.ts`) swaps the spring entrance for a fade. The stoat form already follows the pixel friends setting through `usePetPrefs()`.

### The bell in the corner wheel

The corner wheel (`src/components/corner-menu.tsx`) gets a bell item on every page. It opens a panel in the same style as the accessibility panel, and the panel shows the state in full:

- **Not subscribed:** "New posts as notifications" and a **Notify me** button.
- **Subscribed:** "Notifications are on" and a **Turn off** button, which unsubscribes and deletes the address from the Worker.
- **Blocked:** "Notifications are blocked for this site. Allow them from the lock icon in the address bar."
- **iPhone outside the Home Screen:** "On iPhone, tap Share, then Add to Home Screen, and open the site from there."
- **No push support:** "This browser can't show notifications."

Every state ends with an RSS link to `/feed.xml`, using lucide's `Rss` icon. This is where the feed becomes visible.

### The notification

Title: `New post: <title>`. Body: the post's description. Icon: `/apple-touch-icon.png`. Clicking it opens the post in the locale the reader subscribed from, and focuses an open tab of the site if there is one. Titles and descriptions stay English, because `/feed.xml` is English only.

## How it works

### Client

`public/sw.js` is a small service worker with two handlers: `push` and `notificationclick`. It is registered only when the reader says yes, so readers who never subscribe never install it. Later visits find it with `navigator.serviceWorker.getRegistration()` to work out the bell's state.

Pushes carry no payload. On `push`, the worker fetches `/feed.xml` with `cache: 'no-store'`, reads the newest `<item>`, and shows its title, description and link. This means the sender needs no payload encryption (RFC 8291) and stores no per-browser encryption keys, only the push address. If the fetch fails, it shows "New post on khimani.dev" with a link to `/blog/`, because browsers penalize a push that shows no notification.

At subscribe time the page writes the reader's locale prefix to the worker's Cache Storage under the key `/__notify-locale`. `notificationclick` reads it and opens `/<locale>/blog/<slug>/`, or `/blog/<slug>/` for English.

The VAPID public key is a build-time variable, `VITE_VAPID_PUBLIC_KEY`, set in the deploy workflow's environment.

### Worker

The reactions Worker in `workers/reactions` gains a `/push` route family on api.khimani.dev:

| Route | Who calls it | What it does |
|---|---|---|
| `PUT /push/subscribers` | the site | Body `{ endpoint, locale }`. Stores the address, or updates its locale. |
| `DELETE /push/subscribers` | the site | Body `{ endpoint }`. Deletes the address. |
| `GET /push/subscribers?after=<id>` | the sender | Pages of 1,000 addresses, ordered by id. |
| `POST /push/prune` | the sender | Body `{ endpoints: [...] }`. Deletes addresses the push services reported gone. |
| `GET` and `PUT /push/last` | the sender | Reads or sets the guid of the last announced post. |

The two site routes check `Origin` against `ALLOWED_ORIGIN`, accept only `https:` endpoints on the known push hosts (`fcm.googleapis.com`, `*.push.services.mozilla.com`, `*.notify.windows.com`, `web.push.apple.com`), and are limited to 10 writes per address per day with the same hashed-address scheme `countAdd` uses. The sender routes require `Authorization: Bearer <NOTIFY_TOKEN>`, a Worker secret.

Migration `0003_push.sql` adds two tables:

```sql
CREATE TABLE push_subscribers (id INTEGER PRIMARY KEY, endpoint TEXT NOT NULL UNIQUE, locale TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE push_state (key TEXT PRIMARY KEY, value TEXT NOT NULL);
```

### Sending

A `notify` job in `.github/workflows/deploy.yml` runs after `deploy` and calls `scripts/notify-subscribers.mjs`. The script uses only Node built-ins:

1. Fetch `https://khimani.dev/feed.xml`, retrying for up to five minutes until the deployed feed is served, and read the newest item's guid.
2. Read `/push/last`. If no last guid is stored yet, write the current guid and stop, so the first deploy announces nothing. If the guid matches, stop.
3. Page through `/push/subscribers`. For each address, `POST` an empty body with `TTL: 86400`, `Urgency: normal` and a VAPID `Authorization` header. The JWT is ES256 signed with `node:crypto`, one token per push-service origin, and sends run 50 at a time.
4. Collect addresses that answered `404` or `410`, send them to `/push/prune`, and write the new guid to `/push/last`.

GitHub Actions runs the script so it has no outgoing-request limit. On the Workers free plan a run can make only 50 outgoing requests and gets 10 ms of CPU, so reaching thousands of browsers from the Worker would take hundreds of runs.

Secrets: `VAPID_PRIVATE_KEY` and `NOTIFY_TOKEN` in GitHub Actions, and `NOTIFY_TOKEN` in the Worker. `VAPID_SUBJECT` is `https://khimani.dev`, so no contact email is published.

## Privacy

Only the push address and a locale prefix are stored. The address is a URL issued by the reader's browser vendor and identifies nothing beyond that browser's subscription. The privacy page (`src/routes/privacy/index.tsx`) gets a "Post notifications" section next to "Reactions". It says what is stored, that turning the bell off deletes it, and that an address the push service reports gone is deleted on the next send.

## Text and locales

Every string goes into the six locale files in `src/i18n/locales/`. The stoat's lines stay lowercase in every locale that has case.

## Testing

- Worker routes: added to `workers/reactions/src/index.test.ts`, which already runs on `node:sqlite`. Cases: origin check, endpoint host allowlist, the daily write limit, bearer auth on sender routes, paging order, and pruning.
- Sender: a test for the JWT (header, claims, signature verifies with the public key) and for the guid comparison, which stops on the first run, stops on a match, and sends on a new guid.
- Pop-up rules: a test for the pure function that decides whether to ask, covering an existing subscription, denied permission, support, iPhone and route.
- In the browser: subscribe on Chrome desktop against the real Worker, deploy a draft-flag flip, and check the notification arrives and opens the right locale. Firefox desktop gets the same check. Safari web push is checked on a Home Screen install, which needs the owner's iPhone.

## Open risk

Payload-less push in Safari must still show a notification for every push. The feed fetch happens inside `event.waitUntil`, which the spec allows, but this has not been checked on a real device yet. If Safari refuses, the fallback is to encrypt a small payload in the sender, which means storing each browser's `p256dh` and `auth` keys too.

## Out of scope

- Email.
- Per-topic or per-tag subscriptions.
- Notifications for edits or translations.
- A count of subscribers on the site.
