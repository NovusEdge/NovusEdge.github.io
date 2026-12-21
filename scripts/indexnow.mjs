// Runs in .github/workflows/deploy.yml after the Pages deploy, with the files the push changed as arguments.
// IndexNow passes each URL to Bing, Yandex, Seznam and Naver. Only post pages are sent: a code change
// touches every page's HTML, and resubmitting unchanged pages gets a host's pings ignored.
import { publishedSlugs } from './drafts.mjs'

export const KEY = 'c30eac13ee87ba16298febf525bac01a'
const ORIGIN = 'https://khimani.dev'
const POST_SOURCE = /^src\/content\/blog\/(?:translations\/([a-z]+)\/)?([^/]+)\.md$/

export function urlsForChanges(files, published) {
  const urls = new Set()
  for (const file of files) {
    const [, locale, slug] = POST_SOURCE.exec(file) ?? []
    if (!slug || !published.includes(slug)) continue
    urls.add(`${ORIGIN}/${locale ? `${locale}/` : ''}blog/${slug}/`)
  }
  if (urls.size) urls.add(`${ORIGIN}/blog/`)
  return [...urls]
}

if (import.meta.main) {
  const urlList = urlsForChanges(process.argv.slice(2), publishedSlugs())
  if (!urlList.length) {
    console.log('indexnow: no post changed')
    process.exit(0)
  }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'khimani.dev', key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList }),
  })
  // 200 and 202 both mean accepted; 202 is sent while the key file is still being checked.
  if (!res.ok) throw new Error(`indexnow: answered ${res.status} ${await res.text()}`)
  console.log(`indexnow: ${res.status} for ${urlList.length} URLs\n${urlList.join('\n')}`)
}
