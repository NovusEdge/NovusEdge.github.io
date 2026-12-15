# Blog reactions

Readers react to a post with one or more of 13 animated emoji. Counts are shared across everyone who reads the post, in every locale. Comments are a later, separate spec.

## What the reader sees

A small pill floats at the bottom of the screen while a post is being read.

- **Collapsed:** the post's three most-used reactions with their counts, then the total. Ties break by grid order. With no reactions yet it shows one heart and no number. Below `sm` it shows only the top emoji and the total, so it fits between the corner controls at 320px.
- **Open:** activating the pill opens a grid of all 13 above it, each with its count. Activating an emoji adds the reader's reaction; activating it again removes it. A reader can leave several different reactions, one of each. On short viewports the grid gets a `max-height` and scrolls.
- **The reader's own reactions** get two cues: a gold ring and a filled ink dot under the emoji. The gold ring alone is 2.1:1 on the light theme's bone, under the 3:1 a state indicator needs.
- **Before counts load** nothing renders. The pill fades in when the counts arrive.
- **Failure:** if the counts request fails, the pill does not render. A failed write reverts its optimistic count and shows one line in the open grid ("Couldn't save that, try again"), also announced through a polite live region.
- **Credit and privacy:** the open grid ends with "Animated emoji: [Noto](https://googlefonts.github.io/noto-emoji-animation/) by Google, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode), resized" and one sentence on what is stored (see Privacy).

### Motion

Every emoji rests as a still PNG taken at its animation's rest frame. Hovering or focusing an emoji plays its Lottie animation once. Adding a reaction plays it once and bumps the count. Reduced motion means either the `prefers-reduced-motion` query or the accessibility panel's switch, so the check goes through `prefersReducedMotion()` in `src/lib/motion.ts`. With reduced motion on, no animation file is fetched.

`lottie-web` already ships in the site through `react-useanimations` on the contact card. The pill imports it dynamically on the first hover, focus or tap, so a reader who never touches the pill loads no animation code.

### Placement and mounting

The pill renders after `<PostBody />` in `src/routes/blog/post.tsx`, inside the page's normal flow, as a zero-height wrapper with `position: sticky; bottom: 1.5rem`. It is not portalled to `body`. As a result:

- Tab order is article, pill, footer, so keyboard users reach it right after the post.
- It floats while the article is on screen, comes to rest at the article's end, and scrolls away with it. It needs no footer observer, and it stays visible through the last paragraphs.
- It sits above the corner controls' row at `bottom-[5.25rem]` below `sm`, the same height `ListenBar` uses, so it never overlaps the corners at 320px.
- On a post with a narration (the `PostNarration` condition, `post.audio && contentLocale === 'en'`), it adds a fixed offset sized for the listen bar's open state (about 102px), so it does not jump when the waveform opens.

Sticky positioning survives the `.page-enter` transform. That holds for the generic page; the browser pass confirms it on every bespoke page.

Three bespoke pages already use the bottom centre: the spatial post's chapters pill, the portal post's progress strip, and the full-viewport stages on the meaning, millennium and text-tone pages. `post.tsx` gets a `REACTIONS_PLACEMENT` table keyed by slug, next to `HIDE_SIDE_FLOURISH` and `POST_HERO`, holding an extra bottom offset or `hidden`. The browser pass decides each entry.

It renders only after `useHydrated()`, and joins the `rails` list in `src/components/client-rails.test.tsx`, the repo's guard for client-only components. Drafts never show it.

### Semantics

- Pill: a `<button>` with `aria-expanded` and `aria-controls`, named "Reactions: {{count}}".
- Grid: `role="group"` with a label, placed right after the pill in the DOM. Thirteen `<button aria-pressed>`, each named "{{emoji name}}, {{count}}".
- Escape closes the grid and returns focus to the pill. A pointer press outside closes it, following `src/components/portal-progress.tsx`.
- Targets are at least 44px.

### Text

New keys in `src/i18n/locales/en.json`: pill label, group label, the 13 emoji names, the failure line, the credit and the privacy sentence. No plural keys. Run `pnpm i18n:translate`, then commit the five other catalogs and `translations.lock.json`. `src/i18n/catalogs.test.ts` fails the deploy if a locale lacks a key.

## The 13 emoji

| name | codepoint | rest frame |
|---|---|---|
| clap | 1f44f | marker |
| heart | 2764_fe0f | 75 |
| mindblown | 1f92f | 29 |
| joy | 1f602 | 116 |
| sob | 1f62d | 100 |
| sparkles | 2728 | marker |
| dancer | 1f483 | marker |
| wilted | 1f940 | marker |
| thinking | 1f914 | marker |
| skull | 1f480 | 4 |
| moai | 1f5ff | 0 (no marker) |
| fire | 1f525 | marker |
| party | 1f389 | 25 |

The grid shows them in this order, the order the owner picked them. The names are the API's `emoji` values, so renaming one later is a data migration. "marker" means the `rest` marker in that emoji's `lottie.json`, which Google's FAQ names as the static pose; the numbers above are the frames the review measured.

`scripts/reaction-emoji.mjs` (Node, with ImageMagick for the PNGs) runs once and writes, per emoji, to `public/assets/reactions/`:

- `<name>.json`: the Lottie file from `fonts.gstatic.com/s/e/notoemoji/latest/<codepoint>/lottie.json` (2 to 76 KB gzipped, about 250 KB for all 13).
- `<name>.png`: 96px, rendered from `512.webp` at the rest frame.

It also writes `CREDITS.txt` beside them with the attribution above. All files are committed. The site never requests anything from Google at runtime.

## API

A Cloudflare Worker, `khimani-reactions`, served at `https://api.khimani.dev` with `workersDev: false`. It ships once the khimani.dev zone is active on Cloudflare. A WAF rate limiting rule, the Cache API and a reliable address all need the custom domain, so there is no interim `workers.dev` phase.

The site reads `import.meta.env.VITE_REACTIONS_API ?? 'https://api.khimani.dev'`. The CI build sets nothing; the variable only overrides the default locally.

| Method | Path | Headers | Returns |
|---|---|---|---|
| OPTIONS | any | | 204 with CORS headers |
| GET | `/reactions/:slug` | none | `{ counts: { [emoji]: n } }` |
| PUT | `/reactions/:slug/:emoji` | `X-Reader` | `{ counts }` after adding |
| DELETE | `/reactions/:slug/:emoji` | `X-Reader` | `{ counts }` after removing |

GET sends no custom header, so it is a simple CORS request with no preflight. That keeps a post view to one Worker request. It also means a reader who never reacts never gets an ID.

### CORS

Every response, errors included, carries `Access-Control-Allow-Origin` (the request's origin echoed when it is on the allow list), `Vary: Origin`. Preflight responses add `Access-Control-Allow-Methods: GET, PUT, DELETE`, `Access-Control-Allow-Headers: X-Reader` and `Access-Control-Max-Age: 7200`. The allow list comes from a Worker variable: `https://khimani.dev` in production, the Vite dev origin for the local Worker.

### Reader identity

The site generates a UUID on the reader's first reaction and keeps it in `localStorage`, together with the set of emoji this reader has on each slug. That set drives the gold ring. PUT and DELETE are idempotent per reader, so a client that drifts from the server heals on the next tap. If `localStorage` throws, the ID lives in memory for the session, following the try/catch in `accessibility-panel.tsx`.

The client sends one write at a time per post, chained on a promise. It applies returned counts only when its queue is empty, so a quick add-then-remove cannot land out of order or be overwritten by a late response.

### Validation

- `emoji` must be one of the 13 names.
- `X-Reader` must be a lowercase UUID; anything else is a 400.
- On PUT, `slug` must match `^[a-z0-9-]{1,100}$` and appear as a `/blog/<slug>/` link in the feed at the Worker's `FEED_URL` variable (`https://khimani.dev/feed.xml` in production). The slug list lives in a module-scope variable for ten minutes. On a miss it refetches if the list is older than 60 seconds, because a new post is shared while GitHub Pages still serves its cached feed. If the fetch fails the Worker keeps the last list; with no list at all it returns 503.
- GET does not check the feed. It creates no rows, so an unknown slug returns empty counts.

### Abuse limits

Clearing `localStorage` produces a new reader, so the reader ID alone does not stop inflation. Each address gets at most 60 writes a day, counted in D1:

- The address comes from `CF-Connecting-IP` only. IPv6 is keyed on its /64 prefix, since one home connection can rotate through a whole /64.
- The Worker stores `sha256(salt + address)`. The salt is random per UTC day. The first write of a day runs `INSERT OR IGNORE` on the day's salt and then reads it back, so two simultaneous first writes agree on one salt.
- Checking and counting is one statement: `INSERT INTO ip_writes ... ON CONFLICT DO UPDATE SET n = n + 1 RETURNING n`. Over 60, the write is refused with 429.
- A daily cron runs `DELETE ... WHERE day < :today` on both `ip_writes` and `salts`.

These hashes are a pseudonym, not anonymity: anyone who can read the database can test every IPv4 address against the day's salt in minutes. That is acceptable for a rate limit and is how the privacy sentence describes it.

GET is covered by the free plan's one WAF rate limiting rule (per IP, 10-second window) on `api.khimani.dev`.

### Storage (D1)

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

PUT is `INSERT OR IGNORE INTO reactions`, and DELETE deletes the reader's row, so the triggers only fire when a reaction really changes. GET is `SELECT emoji, n FROM counts WHERE slug = ? AND n > 0`, at most 13 rows. Counting rows directly would cost one read per reaction per view: a post with 300 reactions and 30,000 views would read 9 million rows, past the free tier's 5 million a day, and D1 would refuse every query on the account until midnight UTC. With the counts table, the Worker's 100,000 requests a day is the limit that binds first.

`created_at` is kept as the handle for removing an abuse burst by hand.

All responses send `Cache-Control: no-store`. A Worker response does not reach Cloudflare's edge cache without the Cache API, and a browser-cached GET would show a reader a ring on an emoji whose count leaves them out.

## Privacy

The Worker keeps a random reader ID, created only when someone reacts and linked to nothing else, and a salted hash of the address for up to a day. D1's Time Travel can restore the database for seven days, so the hashes exist in backups that long. No cookies, names or emails. The grid's sentence: "Reacting stores a random ID on this device. To limit spam, a scrambled form of your IP address is kept for up to a day, and in backups for a week."

## Project layout and deployment

- `workers/reactions/` is its own package: `package.json` with `"type": "module"`, and `cf`, `vite` and `@cloudflare/vite-plugin` as dev dependencies. It is a standalone package, not a pnpm workspace member, so the site's install is unchanged. `workerd` goes in that package's allowed builds so `cf dev` has a runtime.
- `cloudflare.config.ts` declares the D1 binding, `domains: ['api.khimani.dev']`, `workersDev: false`, the daily scheduled trigger and the variables `ALLOWED_ORIGIN` and `FEED_URL`.
- Every `cf dev`, `cf build` and `cf deploy` runs from `workers/reactions/`. Run from the repo root, `cf` would detect the site's `vite.config.ts` and set the site itself up as a Cloudflare project.
- The handlers import nothing Worker-specific, so the root Vitest run tests them against a `node:sqlite` fake with no new dependency. The Worker is typechecked on its own, because the root `tsconfig.json` covers only `src`.
- Local development runs `cf dev` with local D1, `ALLOWED_ORIGIN` set to the Vite origin and `FEED_URL` unset. The feed is written by `scripts/postbuild.mjs`, so the dev server has none; with no `FEED_URL` the Worker skips the slug check, which lets drafts be tested. The site points at it through `VITE_REACTIONS_API` in `.env.development.local`. Dev taps never touch production counts.
- Deploy order, by hand, because `deploy.yml` only publishes Pages: `cf deploy` (provisions D1), `cf d1 migrations apply <database-id>`, a curl smoke test against the real database (OPTIONS, PUT twice, GET, DELETE twice, an IPv6-style address), then the WAF rule, then merge the site PR.

## Testing

- Worker, through its `fetch` entry, not just the handlers: preflight and CORS headers on 200, 400, 404, 429 and 503; unknown emoji; invalid `X-Reader`; unknown slug on PUT and on GET; idempotent PUT; DELETE of a missing reaction; counts staying right through both; the 61st write in a day; two IPv6 addresses in one /64 sharing a limit; simultaneous first writes of a day agreeing on one salt.
- Site: the pill's ordering (top three by count, ties by grid order); the optimistic update and revert; an add-then-remove whose responses arrive in reverse order; the client-rails guard.
- Browser: 1280 and 390, light and dark, at the A++ font size, on the generic post page, every bespoke branch in `post.tsx`, and a dev fixture post with `audio:` front matter (no published post has one yet). Animations are checked playing, not from stills. Keyboard: Tab reaches the pill after the article, Escape returns focus.

## Out of scope

Comments, reactions on the blog index cards, a free-choice emoji picker, and any admin view. Counts can be read with `cf d1` queries.
