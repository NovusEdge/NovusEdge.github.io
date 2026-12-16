import { StrictMode } from 'react'
import { hydrateRoot, createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { animateFavicon } from './lib/favicon'
import './styles/global.css'

// mount synchronously: a top-level `await import(...)` here made the entry an async
// module and the mount side-effect silently never ran in the prerendered build.
if (typeof window !== 'undefined') {
  const root = document.getElementById('root')!
  const app = (
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  )
  if (root.childElementCount > 0) hydrateRoot(root, app)
  else createRoot(root).render(app)
  void animateFavicon()
}

export async function prerender(data: { url: string }) {
  const { prerender: renderStatic } = await import('react-dom/static')
  const { StaticRouter } = await import('react-router')
  const { headState, DEFAULT_SHARE_IMAGE } = await import('./lib/meta')
  const { getPost } = await import('./lib/posts')
  const { LOCALES, localeFromPath, stripLocale } = await import('./i18n/paths')
  const { structuredData } = await import('./lib/structured-data')
  const { getProject, projects } = await import('./content/projects')
  const { default: shareCards } = (await import('./content/og-images.json')) as { default: Record<string, string> }
  // Blog routes suspend while loading a post, so metadata is only final once
  // the complete tree has rendered. renderToString only emits the fallback.
  const { prelude } = await renderStatic(
    <StaticRouter location={data.url}>
      <App />
    </StaticRouter>,
    { onError(error) { throw error } },
  )
  const html = await new Response(prelude).text()
  const origin = 'https://khimani.dev'
  const pathname = new URL(data.url, origin).pathname.replace(/\/+$/, '') || '/'
  const locale = localeFromPath(pathname)
  const slug = /^\/blog\/([^/]+)$/.exec(stripLocale(pathname))?.[1]
  const post = slug ? await getPost(slug, locale.code) : undefined
  // Project pages and the stack sub-views have no translated body, only translated chrome, and
  // Search Console folded the locale copies into the English page as duplicates. Keep in step
  // with ENGLISH_ONLY in scripts/postbuild.mjs, which leaves them out of the sitemap.
  const englishOnly = /^\/(portfolio\/[^/]+|stack\/(editorial|graph))$/.test(stripLocale(pathname))
  const canonicalPath = post && post.contentLocale !== locale.code
    ? `/blog/${post.slug}`
    : englishOnly ? stripLocale(pathname) : pathname
  const canonical = `${origin}${canonicalPath === '/' ? '/' : `${canonicalPath}/`}`
  const elements: { type: string; props: Record<string, string>; children?: string }[] = [
    { type: 'link', props: { rel: 'canonical', href: canonical } },
    { type: 'meta', props: { name: 'description', content: headState.description } },
    { type: 'meta', props: { property: 'og:title', content: headState.title } },
    { type: 'meta', props: { property: 'og:description', content: headState.description } },
    { type: 'meta', props: { property: 'og:url', content: canonical } },
    { type: 'meta', props: { property: 'og:type', content: post ? 'article' : 'website' } },
    { type: 'meta', props: { name: 'twitter:title', content: headState.title } },
    { type: 'meta', props: { name: 'twitter:description', content: headState.description } },
    { type: 'meta', props: { name: 'twitter:card', content: 'summary_large_image' } },
  ]
  if (post) {
    for (const alternate of LOCALES) {
      const translated = await getPost(post.slug, alternate.code)
      if (translated?.contentLocale !== alternate.code) continue
      elements.push({ type: 'link', props: { rel: 'alternate', hreflang: alternate.htmlLang, href: `${origin}${alternate.prefix}/blog/${post.slug}/` } })
    }
    elements.push({ type: 'link', props: { rel: 'alternate', hreflang: 'x-default', href: `${origin}/blog/${post.slug}/` } })
    elements.push({ type: 'meta', props: { property: 'article:published_time', content: new Date(post.date).toISOString() } })
  }
  // Cards come from scripts/og-images.mjs; a post without one shares its raw thumbnail, which
  // can be an mp4 or a multi-MB GIF, so the card also stands in as the JSON-LD article image.
  const card = post ? shareCards[post.slug] : undefined
  if (headState.pageTitle !== '404') {
    const projectSlug = /^\/portfolio\/([^/]+)$/.exec(stripLocale(pathname))?.[1]
    elements.push({
      type: 'script',
      props: { type: 'application/ld+json' },
      children: structuredData({
        canonical,
        path: stripLocale(canonicalPath),
        localePrefix: localeFromPath(canonicalPath).prefix,
        title: headState.title,
        pageTitle: headState.pageTitle,
        description: headState.description,
        image: card ?? headState.image,
        inLanguage: LOCALES.find((entry) => entry.code === (post?.contentLocale ?? locale.code))?.htmlLang ?? locale.code,
        post,
        project: projectSlug ? getProject(projectSlug) : undefined,
        projects,
      }),
    })
  }
  if (headState.pageTitle !== '404') {
    const image = card ?? headState.image ?? DEFAULT_SHARE_IMAGE
    elements.push(
      { type: 'meta', props: { property: 'og:image', content: `${origin}${image}` } },
      { type: 'meta', props: { name: 'twitter:image', content: `${origin}${image}` } },
    )
    if (image === card || image === DEFAULT_SHARE_IMAGE) {
      elements.push(
        { type: 'meta', props: { property: 'og:image:type', content: 'image/jpeg' } },
        { type: 'meta', props: { property: 'og:image:width', content: '1200' } },
        { type: 'meta', props: { property: 'og:image:height', content: '630' } },
      )
    }
  }
  if (headState.lang === 'zh-Hans') {
    elements.push({
      type: 'link',
      props: {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&display=swap',
      },
    })
  }
  const { needsPageFonts, PAGE_FONTS_HREF, PAGE_FONTS_ID } = await import('./lib/page-fonts')
  if (needsPageFonts(stripLocale(pathname))) {
    elements.push({ type: 'link', props: { rel: 'stylesheet', id: PAGE_FONTS_ID, href: PAGE_FONTS_HREF } })
  }
  if (stripLocale(pathname) === '/blog/text-is-not-tone') {
    const { FONT_LINKS, fontLinkId } = await import('./components/text-tone/fonts')
    FONT_LINKS.forEach((href, i) => elements.push({ type: 'link', props: { rel: 'stylesheet', id: fontLinkId(i), href } }))
  }
  return {
    html,
    head: {
      lang: headState.lang,
      title: headState.title,
      elements: new Set(elements),
    },
  }
}
