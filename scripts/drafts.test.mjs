import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { build } from 'vite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { draftSlugs, excludeDrafts, publishedSlugs, unpublishedFiles } from './drafts.mjs'

const blog = resolve('src/content/blog')

// The first plain-ASCII body line long enough to be unique, so JSON escaping in
// the bundle cannot hide a match.
function probes(file) {
  const raw = readFileSync(join(blog, file), 'utf8')
  const title = /^title:\s*['"]?(.*?)['"]?\s*$/m.exec(raw)?.[1] ?? ''
  const body = raw.split(/^---$/m).slice(2).join('---')
  const line = body.split('\n').find((l) => /^[A-Za-z0-9 ,.]{60,}$/.test(l.trim()))
  return [title, line?.trim().slice(0, 60) ?? ''].filter(Boolean)
}

function allFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name))
}

async function buildPosts(out, entry, plugins) {
  await build({
    configFile: false,
    logLevel: 'silent',
    plugins,
    build: {
      outDir: out,
      emptyOutDir: true,
      lib: { entry, formats: ['es'], fileName: 'bundle' },
    },
  })
  return allFiles(out).map((f) => readFileSync(f, 'utf8')).join('\n')
}

describe('draft posts stay out of a production build', { timeout: 120_000 }, () => {
  let dir
  let entry
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'draft-leak-'))
    entry = join(dir, 'entry.ts')
    // Everything that carries post text into the bundle: both blog globs and
    // the slug-keyed title files.
    writeFileSync(
      entry,
      [
        `export { posts, getPost } from ${JSON.stringify(resolve('src/lib/posts.ts'))}`,
        `import l from ${JSON.stringify(resolve('src/i18n/blog-listings.json'))}`,
        `import t from ${JSON.stringify(resolve('src/content/thumbnails.json'))}`,
        'export { l, t }',
      ].join('\n'),
    )
  })
  afterAll(() => rmSync(dir, { recursive: true, force: true }))

  const drafts = draftSlugs()

  it('has drafts to check', () => {
    expect(drafts.length).toBeGreaterThan(0)
  })

  it('leaks without the plugin, so the check can fail', async () => {
    const out = await buildPosts(join(dir, 'control'), entry, [])
    const [title] = probes(`${drafts[0]}.md`)
    expect(out).toContain(title)
  })

  it('contains no draft title, body line, or slug-keyed entry with the plugin', async () => {
    const out = await buildPosts(join(dir, 'dist'), entry, [excludeDrafts()])
    for (const file of unpublishedFiles()) {
      for (const probe of probes(file)) expect(out, `${file}: ${probe}`).not.toContain(probe)
    }
    for (const slug of drafts) expect(out, slug).not.toContain(`"${slug}"`)
  })

  it('turns a draft-only page branch into false and leaves published slugs alone', () => {
    const [draft] = drafts
    const published = publishedSlugs()[0]
    const src = `if (post.slug === '${draft}') a(); if (p.slug==='${published}') b()`
    const out = excludeDrafts().transform(src, resolve('src/routes/blog/post.tsx')).code
    expect(out).toBe(`if (false) a(); if (p.slug==='${published}') b()`)
  })
})
