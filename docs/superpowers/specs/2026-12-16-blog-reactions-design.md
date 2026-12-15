# Blog reactions

Readers react to a post with one or more of 13 animated emoji. Counts are shared across everyone who reads the post, in every locale. Comments are a later, separate spec.

## What the reader sees

A small pill floats near the bottom of the screen while a post is open.

- **Collapsed:** the post's three most-used reactions with their counts, then the total. With no reactions yet it shows one heart and no number.
- **Open:** tapping the pill opens a grid of all 13 above it. Tapping an emoji adds the reader's reaction; tapping it again removes it. A reader can leave several different reactions, one of each.
- **The reader's own reactions** are ringed in the gold accent in the grid and in the pill.
- **Motion:** every emoji shows a still frame. Hovering or focusing one swaps in its animation. Adding a reaction plays that emoji's animation once and bumps the count. Under `prefers-reduced-motion` the animated files are never requested.
- **Placement:** the pill is centred at `bottom-6`, between the corner buttons (accessibility, pet, contents). On a post with a narration it sits directly above the listen bar instead. It fades in once the reader is past the hero and fades out while the footer is on screen.
- **Credit:** the open grid ends with one line: "Animated emoji: Noto by Google, CC BY 4.0", linked to the licence, followed by the privacy sentence below. Both strings go through i18n like the rest of the site's UI text.
- **Failure:** if the counts request fails, the pill does not render. A failed reaction reverts its optimistic count.

It mounts the way `PostNarration` does, outside `PostBody` in `src/routes/blog/post.tsx`, so every bespoke page gets it without per-page edits. Drafts never show it. It renders only after `useHydrated()`, because the counts are client-only.

## The 13 emoji

`clap, heart, mindblown, joy, sob, sparkles, dancer, wilted, thinking, skull, moai, fire, party`

The grid shows them in this order, which is the order the owner picked them in. These names are the API's `emoji` values, so a rename later is a data migration.

Assets come from Google's Noto animated emoji (`fonts.gstatic.com/s/e/notoemoji/latest/<codepoint>/512.webp`). `scripts/reaction-emoji.sh` downloads them once and writes, per emoji:

- `public/assets/reactions/<name>.webp`: animated, 96px, lossy quality 80 (about 50 to 150 KB each).
- `public/assets/reactions/<name>.png`: the first frame, 96px (a few KB each).

Both are committed. The site never requests anything from Google at runtime.

## API

A Cloudflare Worker, `khimani-reactions`, in `workers/reactions/` with its own `cloudflare.config.ts` (the `cf` CLI; there is no Wrangler config in this repo). It serves `api.khimani.dev` once the khimani.dev zone is active on Cloudflare, and its `workers.dev` address until then. The site reads the base URL from `VITE_REACTIONS_API`.

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/reactions/:slug` | | `{ counts: { [emoji]: n } }` |
| PUT | `/reactions/:slug/:emoji` | | `{ counts }` after adding |
| DELETE | `/reactions/:slug/:emoji` | | `{ counts }` after removing |

Every request carries `X-Reader: <id>`, a random UUID the site generates once and keeps in `localStorage`. PUT and DELETE are idempotent per reader, so a double tap cannot count twice.

### Validation

- `emoji` must be one of the 13 names.
- `slug` must match `^[a-z0-9-]{1,100}$` and appear as a `/blog/<slug>/` link in the site's feed (`https://khimani.dev/feed.xml`). The Worker caches the feed's slug list for ten minutes. The feed only lists published posts, so drafts and invented slugs get a 404 and never create rows.
- CORS allows `https://khimani.dev` and the Vite dev origin.

### Abuse limits

Clearing `localStorage` produces a new reader, so the reader ID alone does not stop inflation. Each IP gets at most 60 writes a day. The Worker stores `sha256(daily_salt + ip)`, never the IP. The salt is random per UTC day and kept only in that day's row, so yesterday's hashes cannot be recomputed from a known IP. A daily cron deletes rate-limit rows older than a day. Over the limit, writes return 429 and the client reverts.

### Storage (D1)

```sql
CREATE TABLE reactions (
  slug TEXT NOT NULL,
  emoji TEXT NOT NULL,
  reader TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (slug, emoji, reader)
);
CREATE TABLE ip_writes (
  day TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (day, ip_hash)
);
CREATE TABLE salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
```

Counts are `SELECT emoji, COUNT(*) FROM reactions WHERE slug = ? GROUP BY emoji`, which reads one row per reaction on that post. At the blog's traffic this stays far below the free tier's 5 million row reads a day. If a post ever collects tens of thousands of reactions, a counts table updated in the same batch as the insert is the fix.

GET responses carry `Cache-Control: public, max-age=30`. A reader sees their own change immediately because PUT and DELETE return fresh counts.

## Privacy

The Worker keeps a random reader ID (not linked to anything else) and, for one day, a salted hash of the IP. No cookies, names or emails. The open grid's last line says this in one sentence, next to the credit.

## Testing

- Worker: the handlers are plain functions over a D1-shaped interface, tested with Vitest against a SQLite-backed fake. Cases: unknown emoji, unknown slug, idempotent PUT, DELETE of a reaction that does not exist, the 61st write in a day, CORS from a foreign origin.
- Site: Vitest for the pill's ordering (top three by count, ties broken by grid order) and the optimistic update and revert.
- Browser: the pill and grid at 1280 and 390, light and dark, on the generic post page, a bespoke page and a post with a narration; animations checked playing, not from stills.

## Out of scope

Comments, reactions on the blog index cards, a free-choice emoji picker, and any admin view. Counts can be read with `cf d1` queries.
