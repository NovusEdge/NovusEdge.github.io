import { lazy, Suspense, useEffect, useRef } from 'react'
import { playRouteChange, startSound } from './lib/sound'
import { Routes, Route, useLocation } from 'react-router'
import { I18nextProvider } from 'react-i18next'
import { Header } from './components/header'
import GrainShader from './components/react-bits/GrainShader'
import AboutPage from './routes/about/index'
import NotFound from './routes/not-found'
import { SiteFooter } from './components/site-footer'
import { CornerMenu } from './components/corner-menu'
import { PetPanel } from './components/pet/pet-panel'
import { StagePet } from './components/pet/stage-pet'
import { SeasonalSnow } from './components/seasonal-snow'
import ClickSpark from './components/react-bits/ClickSpark'
import { DEFAULT_LOCALE, PREFIXED_LOCALES, stripLocale, type Locale } from './i18n/paths'
import { LocaleContext } from './i18n/context'
import { i18nFor } from './i18n'
import { headState } from './lib/meta'
import { ensurePageFonts, needsPageFonts } from './lib/page-fonts'
import { OPENJEV_SLUG } from './lib/openjev-data'

// import.meta.env.DEV is replaced at build time, so the whole branch (and the package) drops out of production
const Agentation = import.meta.env.DEV
  ? lazy(() => import('agentation').then((m) => ({ default: m.Agentation })))
  : null

const StackGraphV2 = import.meta.env.DEV ? lazy(() => import('./routes/stack/graph-v2')) : null

// Only the home page ships in the entry chunk. The post figures pull in three.js, KaTeX and
// the shader packages, which made the home page download 1.35 MB of script it never ran.
const routeChunks = {
  blogIndex: () => import('./routes/blog/index'),
  blogPost: () => import('./routes/blog/post'),
  portfolioIndex: () => import('./routes/portfolio/index'),
  project: () => import('./routes/portfolio/project'),
  research: () => import('./routes/research/index'),
  stack: () => import('./routes/stack/index'),
  blips: () => import('./routes/blips/index'),
  privacy: () => import('./routes/privacy'),
  outreach: () => import('./routes/privacy/outreach'),
}
const BlogIndex = lazy(routeChunks.blogIndex)
const BlogPost = lazy(routeChunks.blogPost)
const PortfolioIndex = lazy(routeChunks.portfolioIndex)
const ProjectPage = lazy(routeChunks.project)
const ResearchIndex = lazy(routeChunks.research)
const StackPage = lazy(routeChunks.stack)
const BlipsPage = lazy(routeChunks.blips)
const Privacy = lazy(routeChunks.privacy)
const OutreachPrivacy = lazy(routeChunks.outreach)

function chunkFor(bare: string) {
  if (bare === '/blog') return routeChunks.blogIndex
  if (bare.startsWith('/blog/')) return routeChunks.blogPost
  if (bare === '/portfolio') return routeChunks.portfolioIndex
  if (bare.startsWith('/portfolio/')) return routeChunks.project
  if (bare === '/research') return routeChunks.research
  if (bare.startsWith('/stack')) return routeChunks.stack
  if (bare === '/blips') return routeChunks.blips
  if (bare === '/privacy/outreach') return routeChunks.outreach
  if (bare === '/privacy') return routeChunks.privacy
}

// A route's chunk starts downloading when the pointer or focus reaches a link to it, so a click
// usually finds it loaded. The import() promise is cached, so lazy() reuses the same download.
function usePreloadOnIntent() {
  useEffect(() => {
    const onIntent = (e: Event) => {
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link || link.origin !== location.origin) return
      void chunkFor(stripLocale(link.pathname).replace(/\/+$/, '') || '/')?.()
    }
    document.addEventListener('pointerover', onIntent)
    document.addEventListener('focusin', onIntent)
    return () => {
      document.removeEventListener('pointerover', onIntent)
      document.removeEventListener('focusin', onIntent)
    }
  }, [])
}

const routeLoading = (
  <div className="flex min-h-screen items-center justify-center">
    <StagePet clip="chase_tail" scale={3} />
  </div>
)

const NotifyAsk = lazy(() => import('./components/notify-ask'))
const WinToast = lazy(() => import('./components/win-toast'))
const FriendsLayer = lazy(() => import('./components/pet/friends-layer').then((m) => ({ default: m.FriendsLayer })))

function LocaleTree({ locale }: { locale: Locale }) {
  const { pathname } = useLocation()
  const bare = stripLocale(pathname).replace(/\/+$/, '') || '/'

  // the prerender pass reads headState after render and writes lang onto <html>
  headState.lang = locale.htmlLang

  usePreloadOnIntent()

  // block body, not an implicit-return arrow: a browser that patches scrollTo to
  // return a Promise (Brave, smooth-scroll extensions) would otherwise feed it to
  // React as the effect cleanup, and StrictMode's teardown throws "destroy is not a function".
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => startSound(), [])

  const firstPath = useRef(true)
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false
      return
    }
    playRouteChange()
  }, [pathname])

  useEffect(() => {
    document.documentElement.lang = locale.htmlLang
  }, [locale.htmlLang])

  // Hanzi has no coverage in the four base families, and a CJK face is far too large to
  // load for the four locales that never render one
  useEffect(() => {
    if (locale.code !== 'zh') return
    const id = 'noto-sans-sc'
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&display=swap'
    document.head.appendChild(link)
  }, [locale.code])

  useEffect(() => {
    if (needsPageFonts(bare)) ensurePageFonts()
  }, [bare])

  // remount + replay the fade-up per route; collapse /stack so its sub-views keep their own slide
  const key = bare.startsWith('/stack') ? '/stack' : pathname

  return (
    <I18nextProvider i18n={i18nFor(locale.code)}>
      <LocaleContext value={locale}>
        <Header />
        {/* The paper pages carry their own grain, or none, so they skip the site's overlay. */}
        {bare !== '/blog/plan-a-ai' && bare !== `/blog/${OPENJEV_SLUG}` && bare !== '/blog/text-is-not-tone' && <GrainShader />}
        <div key={key} className="page-enter">
          {/* nested Routes match against the remainder of the parent path, so these are relative */}
          <Suspense fallback={routeLoading}>
          <Routes>
            <Route path="" element={<AboutPage />} />
            <Route path="blog" element={<BlogIndex />} />
            <Route path="blog/:slug" element={<BlogPost />} />
            <Route path="portfolio" element={<PortfolioIndex />} />
            <Route path="portfolio/:slug" element={<ProjectPage />} />
            <Route path="research" element={<ResearchIndex />} />
            <Route path="stack" element={<StackPage />} />
            <Route path="stack/editorial" element={<StackPage />} />
            <Route path="stack/graph" element={<StackPage />} />
            {StackGraphV2 && (
              <Route
                path="lab/stack-graph"
                element={
                  <Suspense fallback={null}>
                    <StackGraphV2 />
                  </Suspense>
                }
              />
            )}
            <Route path="blips" element={<BlipsPage />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="privacy/outreach" element={<OutreachPrivacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </div>
        {/* universal footer; /stack carries its own colophon (editorial) or runs immersive (graph) */}
        {!bare.startsWith('/stack') && <SiteFooter />}
        <CornerMenu />
        <Suspense fallback={null}>
          <NotifyAsk />
        </Suspense>
        <Suspense fallback={null}>
          <WinToast />
        </Suspense>
        <Suspense fallback={null}>
          <FriendsLayer />
        </Suspense>
        <SeasonalSnow />
        <PetPanel />
      </LocaleContext>
    </I18nextProvider>
  )
}

export default function App() {
  return (
    <ClickSpark sparkColor="#d4a03c" sparkCount={12} sparkSize={12} sparkRadius={20} extraScale={1.2}>
      <Routes>
        {PREFIXED_LOCALES.map((l) => (
          <Route key={l.code} path={`${l.code}/*`} element={<LocaleTree locale={l} />} />
        ))}
        <Route path="/*" element={<LocaleTree locale={DEFAULT_LOCALE} />} />
      </Routes>
      {Agentation && (
        <Suspense fallback={null}>
          <Agentation endpoint="http://localhost:4747" webhookUrl={import.meta.env.VITE_AGENTATION_WEBHOOK} />
        </Suspense>
      )}
    </ClickSpark>
  )
}
