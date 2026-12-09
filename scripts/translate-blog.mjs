import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'

// Verified against https://ai.google.dev/gemini-api/docs/models on 2026-08-27.
const MODEL = 'gemini-3.7-flash'
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

const LOCALES = JSON.parse(readFileSync('src/i18n/locales.json', 'utf8')).filter((l) => !l.default)
const BLOG_DIR = 'src/content/blog'
const TRANSLATIONS_DIR = `${BLOG_DIR}/translations`
const LOCK_PATH = 'src/i18n/content-translations.lock.json'
const LISTINGS_PATH = 'src/i18n/blog-listings.json'

const translationPath = (slug, code) => `${TRANSLATIONS_DIR}/${code}/${slug}.md`

const force = process.argv.includes('--force')
const checkOnly = process.argv.includes('--check')
const dryRun = process.argv.includes('--dry-run')
// The lock is keyed by slug alone, so a locale added later is invisible to it. --locale=xx
// translates just that locale for every post missing it (all posts with --force), leaving the
// others and the lock alone: node --env-file=<path to .env> scripts/translate-blog.mjs --locale=sv
const onlyLocale = process.argv.find((a) => a.startsWith('--locale='))?.slice('--locale='.length)
if (onlyLocale && !LOCALES.some((l) => l.code === onlyLocale)) {
  console.error(`unknown locale ${onlyLocale}`)
  process.exit(1)
}
const TARGETS = onlyLocale ? LOCALES.filter((l) => l.code === onlyLocale) : LOCALES
// --slug=x translates only that post, so one draft can ship without translating the others.
const onlySlug = process.argv.find((a) => a.startsWith('--slug='))?.slice('--slug='.length)

const key = process.env.GEMINI_API_KEY
if (!key && !checkOnly && !dryRun) {
  console.error('GEMINI_API_KEY is not set. Run with: node --env-file=<path to .env> scripts/translate-blog.mjs')
  process.exit(1)
}

const sha = (s) => createHash('sha256').update(s).digest('hex')
const tokens = (s) => new Set(Array.from(s.matchAll(/\{\{(\w+)\}\}/g), (m) => m[1]))
const sameTokens = (a, b) => a.size === b.size && [...a].every((x) => b.has(x))
const readJson = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {})
const writeJson = (p, o) =>
  writeFileSync(p, JSON.stringify(Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]])), null, 2) + '\n')

// Translations live in translations/<code>/, so every .md here is a post.
const slugs = readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.slice(0, -3))

function parseFrontmatter(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!m) return { data: {}, order: [], body: raw }
  const data = {}
  const order = []
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':')
    if (i === -1) continue
    const key = line.slice(0, i).trim()
    data[key] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')
    order.push(key)
  }
  return { data, order, body: raw.slice(m[0].length) }
}

// Splits on fenced code blocks and `**[FIGURE id: ...]**` lines so neither goes through translation
// (Gemini rewrote "FIGURE adapters" as "ABBILDUNG Adapter", and the page looks figures up by that id),
// and the prose between them at `## ` headings so a long post goes out in several requests.
function splitChunks(body) {
  const parts = body.split(/(```[\s\S]*?```|^\*\*\[FIGURE [^\n]*\]\*\*$)/m)
  return parts.flatMap((text, i) => (i % 2 === 1 ? [{ text, isCode: true }] : text.split(/(?=\n## )/).map((t) => ({ text: t, isCode: false }))))
}

// fetch gives up when response headers take over five minutes, and a whole 13,000-word post in one
// request outlasted that. Batches of about this many characters come back well inside it.
const BATCH_CHARS = 8000

async function translateBatched(locale, strings) {
  const out = []
  let batch = []
  let size = 0
  const flush = async () => {
    if (batch.length) out.push(...(await translateStrings(locale, batch)))
    batch = []
    size = 0
  }
  for (const s of strings) {
    if (size + s.length > BATCH_CHARS) await flush()
    batch.push(s)
    size += s.length
  }
  await flush()
  return out
}

async function translateStrings(locale, strings) {
  const prompt = [
    `Translate the following JSON array of strings from English into ${locale.label} (${locale.htmlLang}).`,
    'These are excerpts from a blog post on a personal website about software engineering,',
    'security research, and AI systems.',
    '',
    'Rules:',
    '- Return only a JSON array of strings, in the same order, same length as the input.',
    '- Preserve markdown syntax exactly (links, headings, emphasis, inline code spans).',
    '- Preserve any {{placeholder}} tokens exactly as written, including their spelling.',
    '- Keep the register casual and match the tone of the original.',
    '- Keep em dashes and parenthetical dashes sparse. Prefer natural commas, parentheses, or sentence breaks; do not add dashes where the original uses none.',
    '- Leave proper nouns, brand names, and technology names untranslated.',
    '- An empty string stays an empty string.',
    '',
    JSON.stringify(strings, null, 2),
  ].join('\n')

  const res = await fetch(`${ENDPOINT}?key=${key}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  })
  if (!res.ok) throw new Error(`${locale.code}: ${res.status} ${await res.text()}`)
  const resBody = await res.json()
  const parsed = JSON.parse(resBody.candidates[0].content.parts[0].text)
  if (!Array.isArray(parsed) || parsed.length !== strings.length) {
    throw new Error(`${locale.code}: expected an array of ${strings.length} strings, got ${JSON.stringify(parsed)}`)
  }
  return parsed
}

function buildFrontmatter(data, order, overrides) {
  const lines = order.map((k) => {
    const v = k in overrides ? overrides[k] : data[k]
    return k in overrides ? `${k}: ${JSON.stringify(v)}` : `${k}: ${v}`
  })
  return `---\n${lines.join('\n')}\n---\n`
}

const lock = readJson(LOCK_PATH)
const staleSlugs = slugs.filter((slug) => {
  const raw = readFileSync(`${BLOG_DIR}/${slug}.md`, 'utf8')
  return force || lock[slug] !== sha(raw)
})

if (checkOnly) {
  const missing = []
  for (const slug of slugs) {
    for (const locale of LOCALES) {
      if (!existsSync(translationPath(slug, locale.code))) missing.push(`${locale.code}/${slug}`)
    }
  }
  if (staleSlugs.length || missing.length) {
    if (staleSlugs.length) console.error(`stale posts: ${staleSlugs.join(', ')}`)
    if (missing.length) console.error(`missing translations: ${missing.join(', ')}`)
    process.exit(1)
  }
  console.log('blog translations are current')
  process.exit(0)
}

const pendingSlugs = (onlyLocale ? slugs.filter((s) => force || !existsSync(translationPath(s, onlyLocale))) : staleSlugs).filter(
  (s) => !onlySlug || s === onlySlug,
)
const todoSlugs = dryRun ? pendingSlugs.slice(0, 1) : pendingSlugs
if (!todoSlugs.length) {
  console.log('nothing to translate')
  process.exit(0)
}

console.log(`translating ${todoSlugs.length * TARGETS.length} file(s)`)
let failed = false
for (const slug of todoSlugs) {
  const raw = readFileSync(`${BLOG_DIR}/${slug}.md`, 'utf8')
  const { data, order, body } = parseFrontmatter(raw)
  const chunks = splitChunks(body)
  const proseIdx = chunks.map((c, i) => (c.isCode ? -1 : i)).filter((i) => i !== -1)
  const proseStrings = [data.title ?? '', data.description ?? '', ...proseIdx.map((i) => chunks[i].text)]

  for (const locale of TARGETS) {
    const outPath = translationPath(slug, locale.code)
    let translated
    try {
      translated = await translateBatched(locale, proseStrings)
    } catch (err) {
      console.error(err.message)
      failed = true
      continue
    }

    const checked = translated.map((value, i) =>
      sameTokens(tokens(value), tokens(proseStrings[i])) ? value : proseStrings[i],
    )
    for (let i = 0; i < translated.length; i++) {
      if (checked[i] === proseStrings[i] && translated[i] !== proseStrings[i]) {
        console.error(`${slug} (${locale.code}): chunk ${i} changed its {{placeholders}}, keeping the English text`)
        failed = true
      }
    }

    // A field that starts with a quote comes back from the model with \" escapes, which the
    // listings JSON then double-escapes and the page shows as a literal backslash.
    const [title, description] = checked.slice(0, 2).map((s) => s.replace(/\\"/g, '"'))
    const proseTranslated = checked.slice(2)
    proseIdx.forEach((chunkIndex, j) => {
      chunks[chunkIndex] = { ...chunks[chunkIndex], text: proseTranslated[j] }
    })
    const translatedBody = chunks.map((c) => c.text).join('')
    const frontmatter = buildFrontmatter(data, order, { title, description })
    const out = frontmatter + translatedBody

    if (dryRun) {
      console.log(`--- ${outPath} (dry run) ---`)
      console.log(out)
    } else {
      // A locale added to locales.json has no directory yet.
      mkdirSync(dirname(outPath), { recursive: true })
      writeFileSync(outPath, out)
      console.log(`wrote ${outPath}`)
    }
  }

  if (!dryRun && !onlyLocale) lock[slug] = sha(raw)
}

if (failed) {
  console.error('some translations were rejected. The lock file is unchanged, so the next run retries them.')
  process.exit(1)
}

if (!dryRun) {
  if (!onlyLocale) {
    writeJson(LOCK_PATH, lock)
    console.log(`lock updated for ${todoSlugs.length} post(s)`)
  }

  // Build listings manifest from all locale files
  const listings = {}
  for (const locale of LOCALES) {
    listings[locale.code] = {}
    for (const slug of slugs) {
      const path = translationPath(slug, locale.code)
      if (!existsSync(path)) continue
      const { data } = parseFrontmatter(readFileSync(path, 'utf8'))
      listings[locale.code][slug] = {
        title: data.title || slug,
        description: data.description || '',
      }
    }
  }
  writeFileSync(LISTINGS_PATH, JSON.stringify(listings, null, 2) + '\n')
  console.log(`wrote ${LISTINGS_PATH}`)
}
