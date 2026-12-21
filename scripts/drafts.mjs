// The one place that decides what is a draft. A draft must not reach dist/ in
// any form, so the prerender route list, postbuild, the OG step and the Vite
// plugin below all ask this module instead of re-reading front matter.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const BLOG_DIR = 'src/content/blog'

export function isDraftSource(raw) {
  const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1] ?? ''
  return /^draft:\s*['"]?true['"]?\s*$/m.test(head)
}

// ponytail: 15-line frontmatter re-parse, because the site's TS parser isn't importable from plain .mjs scripts
export function frontmatter(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)
  const data = {}
  if (m) for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(['"])(.*)\1$/, '$2')
  }
  return data
}

const mdFiles = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')) : []

// Translations live under translations/<code>/, so every .md directly in the
// blog folder is an English post.
export function publishedSlugs(blogDir = BLOG_DIR) {
  return mdFiles(blogDir)
    .filter((f) => !isDraftSource(readFileSync(join(blogDir, f), 'utf8')))
    .map((f) => f.slice(0, -3))
    .sort()
}

export function allSlugs(blogDir = BLOG_DIR) {
  return mdFiles(blogDir).map((f) => f.slice(0, -3))
}

export function draftSlugs(blogDir = BLOG_DIR) {
  const published = new Set(publishedSlugs(blogDir))
  return allSlugs(blogDir).filter((s) => !published.has(s))
}

// Every .md under blogDir that must not ship: a draft, a translation of a
// draft, a translation with no published English post, or a translation that
// is marked draft itself. Paths are relative to blogDir.
export function unpublishedFiles(blogDir = BLOG_DIR) {
  const published = new Set(publishedSlugs(blogDir))
  const out = mdFiles(blogDir).filter((f) => !published.has(f.slice(0, -3)))
  const tdir = join(blogDir, 'translations')
  if (existsSync(tdir)) {
    for (const code of readdirSync(tdir)) {
      for (const f of mdFiles(join(tdir, code))) {
        const raw = readFileSync(join(tdir, code, f), 'utf8')
        if (!published.has(f.slice(0, -3)) || isDraftSource(raw)) out.push(`translations/${code}/${f}`)
      }
    }
  }
  return out
}

const ASSET_REF = /\/assets\/blog\/[^\s)"'\]>]+/g

// Files under public/assets/blog that only a draft refers to (from its
// Markdown or its thumbnails.json hero), as paths relative to the web root.
export function draftOnlyAssets(blogDir = BLOG_DIR, thumbsFile = 'src/content/thumbnails.json') {
  const refs = (texts) => new Set(texts.flatMap((t) => t.match(ASSET_REF) ?? []))
  const read = (f) => readFileSync(join(blogDir, f), 'utf8')
  const unpublished = new Set(unpublishedFiles(blogDir))
  const files = [...allSlugs(blogDir).map((s) => `${s}.md`)]
  const tdir = join(blogDir, 'translations')
  if (existsSync(tdir)) {
    for (const code of readdirSync(tdir)) files.push(...mdFiles(join(tdir, code)).map((f) => `translations/${code}/${f}`))
  }
  const drafts = new Set(draftSlugs(blogDir))
  const thumbs = existsSync(thumbsFile) ? Object.entries(JSON.parse(readFileSync(thumbsFile, 'utf8'))) : []
  const thumbText = (isDraft) =>
    thumbs.filter(([slug]) => drafts.has(slug) === isDraft).map(([, v]) => JSON.stringify(v))
  const fromDrafts = refs([...files.filter((f) => unpublished.has(f)).map(read), ...thumbText(true)])
  const fromPublished = refs([...files.filter((f) => !unpublished.has(f)).map(read), ...thumbText(false)])
  return [...fromDrafts].filter((a) => !fromPublished.has(a)).map((a) => a.slice(1))
}

function dropSlugKeys(value, slugs) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value
  const out = {}
  for (const [k, v] of Object.entries(value)) {
    if (!slugs.has(k)) out[k] = dropSlugKeys(v, slugs)
  }
  return out
}

const POSTS_GLOBS = ["'../content/blog/*.md'", "'../content/blog/translations/*/*.md'"]
const SLUG_KEYED_JSON = /\/(i18n\/blog-listings|content\/thumbnails)\.json$/

// Build only. `vite dev` keeps every draft previewable. posts.ts globs the
// blog folder, so the plugin appends negated globs for each unpublished file;
// the title/description JSON files keyed by slug lose their draft entries.
export function excludeDrafts({ blogDir = BLOG_DIR } = {}) {
  let root = process.cwd()
  return {
    name: 'exclude-drafts',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      root = config.root
    },
    transform(code, id) {
      // A page branch such as `post.slug === 'some-draft'` pulls the draft's
      // bespoke components, and their prose, into the bundle. A draft is never
      // rendered in a build, so the test becomes `false` and the branch and its
      // imports are tree-shaken. Publishing the post brings the branch back.
      if (/\/src\/routes\/blog\/[^/]+\.tsx$/.test(id)) {
        const drafts = draftSlugs(blogDir)
        if (!drafts.length) return
        const test = new RegExp(`\\b[A-Za-z_$][\\w$]*\\.slug\\s*===\\s*'(?:${drafts.join('|')})'`, 'g')
        return { code: code.replace(test, 'false'), map: null }
      }
      if (!id.endsWith('/src/lib/posts.ts')) return
      const negated = unpublishedFiles(blogDir).map(
        (f) => `!/${relative(root, resolve(blogDir, f)).split('\\').join('/')}`,
      )
      let out = code
      for (const glob of POSTS_GLOBS) {
        if (!out.includes(glob)) throw new Error(`exclude-drafts: ${glob} not found in posts.ts; update scripts/drafts.mjs`)
        out = out.replace(glob, JSON.stringify([glob.slice(1, -1), ...negated]))
      }
      return { code: out, map: null }
    },
    load(id) {
      if (!SLUG_KEYED_JSON.test(id)) return
      const slugs = new Set(draftSlugs(blogDir))
      return JSON.stringify(dropSlugKeys(JSON.parse(readFileSync(id, 'utf8')), slugs))
    },
  }
}
