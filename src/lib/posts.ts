import { parseFrontmatter } from './frontmatter'

export type Post = {
  slug: string
  title: string
  date: string
  tags: string[]
  description: string
  content: string
  contentLocale: string
  toc?: boolean
  draft?: boolean
  pixel?: string
  // a word of the title the hero sets in gold italic; the title string itself stays plain
  titleEm?: string
  // public path of the author's narration; English only, so translations never set it
  audio?: string
}

const files = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const localeFiles = import.meta.glob('../content/blog/translations/*/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>

function parsePost(slug: string, raw: string, contentLocale = 'en'): Post {
  const { data, content } = parseFrontmatter(raw)
  return {
    slug,
    title: (data.title as string) || slug,
    date: (data.date as string) || '1970-01-01',
    tags: Array.isArray(data.tags) ? data.tags : [],
    description: (data.description as string) || '',
    content,
    contentLocale,
    toc: data.toc === 'true',
    draft: data.draft === 'true',
    pixel: (data.pixel as string) || undefined,
    titleEm: (data.titleEm as string) || undefined,
    audio: (data.audio as string) || undefined,
  }
}

// Drafts list and open normally under `vite dev`. In a build, the excludeDrafts
// plugin (scripts/drafts.mjs) rewrites the two globs above so no draft file is
// bundled, which is why the glob strings must stay literal. The filter below
// is a safety net in production; getPost reads this list, so a draft's URL
// serves the not-found page.
export const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => parsePost(path.split('/').pop()!.replace(/\.md$/, ''), raw))
  .filter((p) => !p.draft || import.meta.env.DEV)
  .sort((a, b) => b.date.localeCompare(a.date))

async function loadPost(slug: string, locale: string): Promise<Post | undefined> {
  const en = posts.find((p) => p.slug === slug)
  if (!en) return undefined
  if (locale === 'en') return en
  const key = `../content/blog/translations/${locale}/${slug}.md`
  const loader = localeFiles[key]
  if (!loader) return en
  const raw = await loader()
  return parsePost(slug, raw, locale)
}

// React discards useMemo state when an initial render suspends. Keep each
// request outside the component so retries read the same promise.
const postRequests = new Map<string, Promise<Post | undefined>>()

export function getPost(slug: string, locale: string): Promise<Post | undefined> {
  const key = `${locale}/${slug}`
  let request = postRequests.get(key)
  if (!request) {
    request = loadPost(slug, locale)
    postRequests.set(key, request)
  }
  return request
}
