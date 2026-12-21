import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { KEY, urlsForChanges } from './indexnow.mjs'

describe('urlsForChanges', () => {
  const published = ['one-in-fifty', 'going-forward']

  it('maps changed published posts and translations to their pages, plus the blog index', () => {
    const files = ['src/content/blog/one-in-fifty.md', 'src/content/blog/translations/ja/going-forward.md', 'src/App.tsx']
    expect(urlsForChanges(files, published)).toEqual([
      'https://khimani.dev/blog/one-in-fifty/',
      'https://khimani.dev/ja/blog/going-forward/',
      'https://khimani.dev/blog/',
    ])
  })

  it('sends nothing for drafts or code-only pushes', () => {
    expect(urlsForChanges(['src/content/blog/a-draft.md', 'scripts/postbuild.mjs'], published)).toEqual([])
  })
})

it('ships the key file IndexNow fetches to verify the host', () => {
  expect(existsSync(`public/${KEY}.txt`)).toBe(true)
  expect(readFileSync(`public/${KEY}.txt`, 'utf8').trim()).toBe(KEY)
})
