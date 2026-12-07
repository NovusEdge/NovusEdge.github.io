import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight } from 'lucide-react'
import { ArrowRight } from '../../components/icons'
import { projects, type Project } from '../../content/projects'
import { hasPage } from './content'
import { prefersReducedMotion } from '../../lib/motion'
import { useLocalePath } from '../../i18n/use-locale-path'
import { useLocale } from '../../i18n/context'
import { COVERS } from './shelf-covers'

// The projects that stand on the shelf: the ones with a cover, in the covers' order.
export const flagships = Object.keys(COVERS).map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean) as Project[]

export const PHASE_LABEL: Record<Project['phase'], string> = {
  building: 'portfolio.phase.building',
  shipped: 'portfolio.phase.shipped',
  'on-ice': 'portfolio.phase.onIce',
  'chaos-era': 'portfolio.phase.chaosEra',
  contributor: 'portfolio.phase.contributor',
}

const TOUR_SECONDS = 9
const HOVER_INTENT_MS = 90
const number = (i: number) => String(i + 1).padStart(2, '0')
// In em, so an arrow follows the size of the text it sits in.
export const ARROW = 'size-[1.2em] shrink-0'

// ArrowRight goes to a page on this site; this one leaves it. The stroke matches the site's own icon set.
export function OutArrow() {
  return <ArrowUpRight aria-hidden="true" strokeWidth={2.25} className={`${ARROW} pf-out`} />
}

/* The leaf's paper grows to fill the screen and the route changes underneath it,
   so the detail page arrives on the sheet its cover was printed on. The sheet
   hangs off <body> because the route's own wrapper unmounts mid-flight. */
function growIntoPage(leaf: HTMLElement, pageColor: string, go: () => void) {
  const from = leaf.getBoundingClientRect()
  const sheet = document.createElement('div')
  Object.assign(sheet.style, {
    position: 'fixed',
    zIndex: '70',
    pointerEvents: 'none',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    background: getComputedStyle(leaf).backgroundColor,
  })
  document.body.append(sheet)
  const lift = () => gsap.to(sheet, { opacity: 0, duration: 0.45, ease: 'power1.out', onComplete: () => sheet.remove() })
  // The router keeps this page on screen until the detail page's chunk has loaded,
  // so the sheet stays down until the leaf has left the document.
  const liftWhenGone = (deadline: number) => {
    if (leaf.isConnected && performance.now() < deadline) requestAnimationFrame(() => liftWhenGone(deadline))
    else lift()
  }
  gsap.timeline()
    .from(sheet, { opacity: 0, duration: 0.18 })
    .to(sheet, { left: 0, top: 0, width: innerWidth, height: innerHeight, backgroundColor: pageColor, duration: 0.6, ease: 'power3.inOut' }, 0)
    .call(() => {
      go()
      liftWhenGone(performance.now() + 4000)
    })
}

/* The stylesheet sizes each headline so that its English text fills its line without wrapping.
   A translation can run longer, and CJK glyphs are about twice as wide, so that size is a ceiling:
   the line is scaled down until its widest part fits. */
function useFittedLine(text: string) {
  const ref = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const line = ref.current
    if (!line) return
    const fit = () => {
      line.style.fontSize = ''
      const overflow = line.scrollWidth / line.clientWidth
      if (overflow > 1) line.style.fontSize = `${(parseFloat(getComputedStyle(line).fontSize) / overflow) * 0.99}px`
    }
    fit()
    // The cover keeps its size while leaves slide, so this fires on a window resize only.
    const resized = new ResizeObserver(fit)
    resized.observe(line.parentElement!)
    document.fonts.ready.then(fit)
    return () => resized.disconnect()
  }, [text])
  return ref
}

function Leaf({ p, index, open, playing, onPick }: { p: Project; index: number; open: boolean; playing: boolean; onPick: (i: number) => void }) {
  const { t } = useTranslation()
  const lp = useLocalePath()
  const locale = useLocale()
  const navigate = useNavigate()
  const intent = useRef(0)
  const head = useFittedLine(locale.code)
  const cover = COVERS[p.slug]
  const pagePath = hasPage(p.slug) ? lp(`/portfolio/${p.slug}`) : null
  // glowup has no page here yet, so its own site stands in as the way in.
  const way = pagePath ? null : (p.links.find((l) => l.label === 'site') ?? p.links[0])
  const coverId = `pf-cover-${p.slug}`

  const openPage = (e: MouseEvent<HTMLAnchorElement>) => {
    const leaf = e.currentTarget.closest<HTMLElement>('.pf-leaf')
    if (!leaf || !cover.page || !pagePath || e.metaKey || e.ctrlKey || e.shiftKey || prefersReducedMotion()) return
    e.preventDefault()
    const dark = document.documentElement.classList.contains('dark')
    growIntoPage(leaf, dark ? cover.page.dark : cover.page.light, () => navigate(pagePath))
  }

  return (
    <article
      className={`pf-leaf${open ? ' is-open' : ''}`}
      data-slug={p.slug}
      // Constant on purpose: the shelf script owns --w after the first paint, and React leaves an unchanged style alone.
      style={{ '--w': index === 0 ? 1 : 0 } as CSSProperties}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        intent.current = window.setTimeout(() => onPick(index), HOVER_INTENT_MS)
      }}
      onPointerLeave={() => clearTimeout(intent.current)}
    >
      <button type="button" className="pf-spine" aria-expanded={open} aria-controls={coverId} onClick={() => onPick(index)}>
        <span className="pf-spine-no">{number(index)}</span>
        <span className="pf-spine-name">{p.title}</span>
        {p.jp && <span className="pf-spine-jp" lang="ja" aria-hidden="true">{p.jp}</span>}
        <span className="pf-spine-year">{p.year}</span>
      </button>
      <div id={coverId} className="pf-cover" inert={!open}>
        {/* The grid lives one level inside the cover, because a container cannot restyle itself from its own container query. */}
        <div className="pf-page" data-layout={cover.layout}>
          <p className="pf-meta">
            <b>{t(PHASE_LABEL[p.phase])}</b>
            <span>{p.year}</span>
            {p.lang && <span>{p.lang}</span>}
            {p.jp && <i lang="ja" aria-hidden="true">{p.jp}</i>}
          </p>
          <h2 ref={head} className="pf-head">{cover.head(t)}</h2>
          {/* Project descriptions are English in every locale, as the detail pages are. */}
          <p className="pf-blurb" lang={locale.default ? undefined : 'en'}>{cover.blurb(p)}</p>
          <div className="pf-scene"><cover.Scene playing={playing} /></div>
          <div className="pf-foot">
            {pagePath && (
              <Link to={pagePath} className="pf-cta" onClick={openPage}>
                {t('portfolio.readMore')} <ArrowRight className={ARROW} />
              </Link>
            )}
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={l === way ? 'pf-cta' : 'pf-chip'}>
                {l.label} <OutArrow />
              </a>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

export function Shelf() {
  const { t } = useTranslation()
  const root = useRef<HTMLDivElement>(null)
  const tourToggle = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState(0)
  const [touring, setTouring] = useState(true)
  const [inView, setInView] = useState(true)
  const shares = useRef(flagships.map((_, i) => Number(i === 0)))

  useGSAP(() => {
    const leaves = gsap.utils.toArray<HTMLElement>('.pf-leaf', root.current)
    // Normalised on every frame: a hover that interrupts a slide leaves the raw values summing to anything.
    const apply = () => {
      const total = shares.current.reduce((a, b) => a + b, 0) || 1
      leaves.forEach((leaf, i) => leaf.style.setProperty('--w', (shares.current[i] / total).toFixed(4)))
    }
    gsap.to(shares.current, {
      ...Object.fromEntries(leaves.map((_, i) => [i, Number(i === active)])),
      duration: prefersReducedMotion() ? 0 : 0.75,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: apply,
    })
  }, { scope: root, dependencies: [active] })

  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 })
    seen.observe(root.current!)
    return () => seen.disconnect()
  }, [])

  useEffect(() => {
    if (!touring || !inView || prefersReducedMotion()) return
    const id = setInterval(() => setActive((a) => (a + 1) % flagships.length), TOUR_SECONDS * 1000)
    return () => clearInterval(id)
  }, [touring, inView])

  const pick = (i: number) => {
    setTouring(false)
    setActive(i)
  }

  return (
    <section aria-label={t('portfolio.shelf.label', { count: flagships.length })}>
      <div className="relative">
        <div
          ref={root}
          className="pf-shelf"
          style={{ '--n': flagships.length } as CSSProperties}
          // Focus anywhere in the shelf stops the tour, except on the toggle itself, which would otherwise read "resume" the moment it is reached.
          onFocusCapture={(e) => {
            if (!tourToggle.current?.contains(e.target)) setTouring(false)
          }}
        >
          {/* The tour moves by itself, so it needs a pause control (WCAG 2.2.2). It is first in the shelf's tab order and shown only on keyboard focus. */}
          <button ref={tourToggle} type="button" className="pf-tour-toggle" onClick={() => setTouring((on) => !on)}>
            {t(touring ? 'portfolio.shelf.pauseTour' : 'portfolio.shelf.resumeTour')}
          </button>
          {flagships.map((p, i) => (
            <Leaf key={p.slug} p={p} index={i} open={i === active} playing={i === active && inView} onPick={pick} />
          ))}
        </div>
        <i aria-hidden="true" className="pf-crop -right-2 -top-2 border-r border-t" />
        <i aria-hidden="true" className="pf-crop -bottom-2 -left-2 border-b border-l" />
        <i aria-hidden="true" className="pf-crop -bottom-2 -right-2 border-b border-r" />
      </div>
    </section>
  )
}
