import { readFileSync, readdirSync, writeFileSync, mkdirSync, cpSync, existsSync, statSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { allSlugs, draftOnlyAssets, publishedSlugs } from './drafts.mjs'

const ORIGIN = 'https://khimani.dev'
const pageUrl = (route) => `${ORIGIN}${route === '/' ? '/' : `${route.replace(/\/+$/, '')}/`}`
const dist = 'dist'

// ponytail: 15-line frontmatter re-parse — shared TS module isn't importable from a plain .mjs build script
function fm(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)
  const data = {}
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')
  }
  return data
}

// Drafts drop out here for the same reason the build leaves them out of the
// bundle: this list feeds the redirect stubs, the RSS items and the sitemap.
const posts = publishedSlugs()
  .map((slug) => ({ slug, ...fm(readFileSync(`src/content/blog/${slug}.md`, 'utf8')) }))
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''))

const draftPaths = new Set(allSlugs().filter((s) => !posts.some((p) => p.slug === s)).map((s) => `/blog/${s}`))

// public/ is copied whole, so a file only a draft refers to (its thumbnail, a
// data file) has to be removed from dist.
for (const asset of draftOnlyAssets()) rmSync(join(dist, asset), { force: true })

// 1) 404.html for GitHub Pages
cpSync(`${dist}/404/index.html`, `${dist}/404.html`)

const locales = JSON.parse(readFileSync('src/i18n/locales.json', 'utf8'))

function writeRedirect(from, to) {
  mkdirSync(`${dist}${from}`, { recursive: true })
  writeFileSync(
    `${dist}${from}/index.html`,
    `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${to}"><link rel="canonical" href="${ORIGIN}${to}"><script>location.replace(${JSON.stringify(to)})</script>`,
  )
}

// 2) redirect stubs for old chirpy URLs /posts/<slug>/ -> /blog/<slug>
for (const { slug } of posts) writeRedirect(`/posts/${slug}`, `/blog/${slug}/`)

// /about/ was its own page until the about page became the home page; Search
// Console flagged the pair as duplicates, so it now points at the home page.
for (const { prefix } of locales) writeRedirect(`${prefix}/about`, `${prefix}/`)

// 3) RSS
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const items = posts
  .map(
    (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${pageUrl(`/blog/${p.slug}`)}</link>
    <guid>${ORIGIN}/blog/${p.slug}</guid>
    <pubDate>${(() => {
      const d = new Date(p.date)
      if (isNaN(d.getTime())) throw new Error(`postbuild: invalid date for post "${p.slug}": ${JSON.stringify(p.date)}`)
      return d.toUTCString()
    })()}</pubDate>
    <description>${esc(p.description)}</description>
  </item>`,
  )
  .join('\n')
writeFileSync(
  `${dist}/feed.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
  <title>NovusEdge</title>
  <link>${ORIGIN}/</link>
  <atom:link href="${ORIGIN}/feed.xml" rel="self" type="application/rss+xml"/>
  <description>Essays and notes on AI agents, systems, hardware and the rest, by Aliasgar Khimani.</description>
  <language>en</language>${posts[0] ? `\n  <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>` : ''}
${items}
</channel></rss>`,
)

// 4) sitemap - walk the shipped dist/ tree instead of hand-listing routes, so
// the sitemap always matches what actually got prerendered. Every directory
// containing an index.html becomes a URL (the dist root itself maps to '/'),
// excluding the /posts/* and /about redirect stubs (added above, not real pages) and /404.
//
// One feed, English only. Locale pages carry translated chrome around identical English
// posts, so a per-locale feed would ship the same items N times.
function findPageDirs(dir, base = '') {
  const routes = []
  if (existsSync(join(dir, 'index.html'))) routes.push(base === '' ? '/' : base)
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) routes.push(...findPageDirs(full, `${base}/${entry}`))
  }
  return routes
}

const byPrefix = new Map(locales.map((l) => [l.prefix, l]))

// map a shipped route back to (locale, bare path) so alternates can be grouped
function split(route) {
  const first = `/${route.split('/')[1]}`
  const locale = byPrefix.get(first)
  if (locale && !locale.default) {
    const rest = route.slice(first.length)
    return { locale, bare: rest === '' ? '/' : rest }
  }
  return { locale: locales.find((l) => l.default), bare: route }
}

// vite.config prerenders no draft route, so draftPaths only guards the sitemap
// against a stale dist/ from an earlier build.
// Locale copies of these canonicalize to the English page (src/main.tsx), so they stay out of the sitemap.
const ENGLISH_ONLY = /^\/(portfolio\/[^/]+|stack\/(editorial|graph))$/

const shippedRoutes = findPageDirs(dist)
  .filter((r) => !r.startsWith('/posts/') && !r.endsWith('/404'))
  .filter((r) => !draftPaths.has(split(r).bare) && split(r).bare !== '/about')
  .filter((r) => {
    const { locale, bare } = split(r)
    if (locale.default) return true
    if (ENGLISH_ONLY.test(bare)) return false
    const slug = /^\/blog\/([^/]+)$/.exec(bare)?.[1]
    return !slug || existsSync(`src/content/blog/translations/${locale.code}/${slug}.md`)
  })
  .sort()

// group by bare path so every URL in a cluster links to every other, which hreflang requires
const clusters = new Map()
for (const route of shippedRoutes) {
  const { locale, bare } = split(route)
  if (!clusters.has(bare)) clusters.set(bare, new Map())
  clusters.get(bare).set(locale.code, route)
}

// Only post dates are real edit dates; a build-time mtime on every other page
// would read as "everything changed today" and Google discounts lastmod that lies.
const postDates = new Map(posts.map((p) => [`/blog/${p.slug}`, p.date]))
if (posts[0]) postDates.set('/blog', posts[0].date)

const urls = shippedRoutes
  .map((route) => {
    const { bare } = split(route)
    const date = postDates.get(bare)
    const lastmod = date ? `\n    <lastmod>${new Date(date).toISOString().slice(0, 10)}</lastmod>` : ''
    const cluster = clusters.get(bare)
    const alternates = [...cluster.entries()]
      .map(([code, url]) => {
        const l = locales.find((x) => x.code === code)
        return `    <xhtml:link rel="alternate" hreflang="${l.htmlLang}" href="${pageUrl(url)}"/>`
      })
      .join('\n')
    const xDefault = cluster.get(locales.find((l) => l.default).code)
    const fallback = xDefault
      ? `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(xDefault)}"/>`
      : ''
    return `  <url>\n    <loc>${pageUrl(route)}</loc>${lastmod}\n${alternates}${fallback}\n  </url>`
  })
  .join('\n')

writeFileSync(
  `${dist}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`,
)

console.log(`postbuild: 404.html, ${posts.length} redirects, feed.xml, sitemap.xml`)
