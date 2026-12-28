import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects, type Project, type Tag } from '../../content/projects'
import { prefersReducedMotion } from '../../lib/motion'
import { PLATES } from './plates'
import { PaneContent, ProjectLink, TAG_LABEL, useCopyLang } from './reading-pane'
import { flagships, PHASE_LABEL } from './shelf'
import './index.css'

gsap.registerPlugin(ScrollTrigger)

const GROUPS: { phase: Project['phase']; heading: string }[] = [
  { phase: 'building', heading: 'portfolio.index.building' },
  { phase: 'shipped', heading: 'portfolio.phase.shipped' },
  { phase: 'on-ice', heading: 'portfolio.phase.onIce' },
  { phase: 'contributor', heading: 'portfolio.index.contributions' },
  { phase: 'chaos-era', heading: 'portfolio.index.earlier' },
]
const TAGS = Object.keys(TAG_LABEL) as Tag[]
// The width at which the shelf stops stacking, and the pane is still wider than a cover's two-column breakpoint. index.css repeats it.
const PANE_QUERY = '(min-width: 1188px)'
const HOVER_INTENT_MS = 90

// Substring, not the blog's fuzzy match: a subsequence match on a whole description lets nearly everything through.
// A project is found by its tags and status in English or in the reader's language.
function matches(p: Project, q: string, t: TFunction) {
  const words = [p.title, p.lang, ...p.tags, ...p.tags.map((tag) => t(TAG_LABEL[tag])), p.phase.replace('-', ' '), t(PHASE_LABEL[p.phase]), ...p.tech, p.description]
  return words.join(' ').toLowerCase().includes(q)
}

export function visibleGroups(list: Project[], query: string, tag: Tag | null, t: TFunction) {
  const q = query.trim().toLowerCase()
  const hits = list.filter((p) => (!tag || p.tags.includes(tag)) && (!q || matches(p, q, t)))
  return GROUPS.map((group) => ({ ...group, items: hits.filter((p) => p.phase === group.phase) })).filter((group) => group.items.length)
}

// null while prerendering and hydrating, so both produce the same markup.
function useMediaQuery(query: string) {
  return useSyncExternalStore<boolean | null>(
    (onChange) => {
      const list = matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => matchMedia(query).matches,
    () => null,
  )
}

function useOnScreen(element: Element | null) {
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    if (!element) return
    const seen = new IntersectionObserver((entries) => setOnScreen(entries[entries.length - 1].isIntersecting))
    seen.observe(element)
    return () => seen.disconnect()
  }, [element])
  return onScreen
}

// The opened row, below the pane's width.
function Expansion({ p, isOpen }: { p: Project; isOpen: boolean }) {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null)
  const onScreen = useOnScreen(panel)
  // The content outlives `isOpen` until the row has closed, or there would be nothing left to animate.
  const [hasContent, setHasContent] = useState(isOpen)
  if (isOpen && !hasContent) setHasContent(true)

  useGSAP(() => {
    if (!panel) return
    gsap.to(panel, {
      gridTemplateRows: isOpen ? '1fr' : '0fr',
      duration: prefersReducedMotion() ? 0 : 0.35,
      ease: 'power2.out',
      overwrite: true,
      onComplete: () => {
        if (!isOpen) return setHasContent(false)
        // A taller row closing above this one can carry it up past the header.
        const row = panel.parentElement!
        // 80 is the fixed header's clearance, the rows' scroll-margin-top in index.css.
        if (row.getBoundingClientRect().top < 80) row.scrollIntoView({ block: 'start' })
      },
    })
  }, { dependencies: [isOpen, panel] })

  return (
    // 0fr is inline and never changes here: GSAP tweens from the inline value (the computed one is in pixels), and React leaves an unchanged style alone.
    <div ref={setPanel} className="pf-expand" inert={!isOpen} style={{ gridTemplateRows: '0fr' }}>
      <div>{hasContent && <PaneContent project={p} playing={isOpen && onScreen} />}</div>
    </div>
  )
}

/* Every project in one list, grouped by status. Beside it a pinned pane shows the selected one;
   where there is no room for the pane, a row opens in place on its first tap. */
export function ProjectIndex() {
  const { t } = useTranslation()
  const copyLang = useCopyLang()
  const root = useRef<HTMLElement>(null)
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState<Tag | null>(null)
  const [selected, setSelected] = useState(() => visibleGroups(projects, '', null, t)[0].items[0].slug)
  const [expanded, setExpanded] = useState<string | null>(null)
  // Two reasons for Earlier work to be open, so clearing a search closes only what the search opened.
  const [openedByReader, setOpenedByReader] = useState(false)
  const [openedByFilter, setOpenedByFilter] = useState(false)
  const isEarlierOpen = openedByReader || openedByFilter

  const isWide = useMediaQuery(PANE_QUERY)
  const hasPane = isWide !== false
  const [pane, setPane] = useState<HTMLElement | null>(null)
  const isPaneOnScreen = useOnScreen(pane)
  // The braces matter: Chrome's scrollTo returns a promise, which React would call as a cleanup.
  useLayoutEffect(() => {
    pane?.scrollTo(0, 0)
  }, [pane, selected])

  const hoverTimer = useRef<number | undefined>(undefined)
  const cancelHover = () => window.clearTimeout(hoverTimer.current)

  const groups = visibleGroups(projects, query, tag, t)
  const rows = groups.flatMap((group) => group.items)
  const reachable = rows.filter((p) => isEarlierOpen || p.phase !== 'chaos-era')
  const tabStop = reachable.find((p) => p.slug === selected) ?? reachable[0]
  const shown = projects.find((p) => p.slug === selected)!

  const applyFilter = (nextQuery: string, nextTag: Tag | null) => {
    setQuery(nextQuery)
    setTag(nextTag)
    const next = visibleGroups(projects, nextQuery, nextTag, t)
    const nextRows = next.flatMap((group) => group.items)
    if (nextRows.length && !nextRows.some((p) => p.slug === selected)) setSelected(nextRows[0].slug)
    const isFiltering = nextQuery.trim() !== '' || nextTag !== null
    setOpenedByFilter(isFiltering && next.some((group) => group.phase === 'chaos-era'))
  }

  const moveTo = (p: Project) => {
    cancelHover()
    // The row has to be in an open group before it can take focus.
    flushSync(() => {
      setSelected(p.slug)
      if (p.phase === 'chaos-era') setOpenedByReader(true)
    })
    root.current?.querySelector<HTMLElement>(`[data-row="${p.slug}"]`)?.focus()
  }

  const onListKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const slug = (e.target as HTMLElement).dataset.row
    if (!hasPane || !slug || e.altKey || e.ctrlKey || e.metaKey) return
    // Earlier work's summary sits between the rows and the pane, so Tab from a row has to skip it.
    if (e.key === 'Tab' && !e.shiftKey) {
      const controls = pane?.querySelectorAll<HTMLElement>('a[href], button') ?? []
      const first = Array.from(controls).find((control) => control.offsetParent)
      if (!first) return
      e.preventDefault()
      first.focus()
      return
    }
    const index = rows.findIndex((p) => p.slug === slug)
    const target = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: rows.length - 1 }[e.key]
    if (target === undefined) return
    e.preventDefault()
    if (rows[target]) moveTo(rows[target])
  }

  // With no hover, or no pane, the first tap shows the project and only the second follows its link.
  const onRowClick = (e: MouseEvent, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    const isShown = hasPane ? selected === slug : expanded === slug
    if (isShown || (hasPane && !matchMedia('(hover: none)').matches)) return
    e.preventDefault()
    cancelHover()
    setSelected(slug)
    if (!hasPane) setExpanded(slug)
  }

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from('.pf-row', {
      opacity: 0,
      y: 10,
      duration: 0.4,
      ease: 'power2.out',
      stagger: 0.016,
      scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
    })
  }, { scope: root })

  const row = (p: Project) => {
    const isSelected = hasPane && selected === p.slug
    const accent = PLATES[p.slug]?.accent
    return (
      <li
        key={p.slug}
        data-open={(!hasPane && expanded === p.slug) || undefined}
        style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}
      >
        <ProjectLink
          p={p}
          className="pf-row"
          data-row={p.slug}
          tabIndex={hasPane && tabStop?.slug !== p.slug ? -1 : undefined}
          aria-current={isSelected || undefined}
          aria-expanded={hasPane ? undefined : expanded === p.slug}
          onClick={(e) => onRowClick(e, p.slug)}
          onPointerEnter={(e) => {
            if (!hasPane || e.pointerType !== 'mouse') return
            hoverTimer.current = window.setTimeout(() => setSelected(p.slug), HOVER_INTENT_MS)
          }}
          onPointerLeave={cancelHover}
        >
          <span className="pf-row-name">{p.title}</span>
          {flagships.includes(p) && <i aria-hidden="true" className="pf-swatch" data-slug={p.slug} />}
          <span className="pf-row-year">{p.year}</span>
          <span aria-hidden="true" className="pf-row-caret">+</span>
          {/* Keeps the description in the link's name for screen readers. */}
          <span className="sr-only" lang={copyLang}>{p.description}</span>
        </ProjectLink>
        {!hasPane && <Expansion p={p} isOpen={expanded === p.slug} />}
      </li>
    )
  }

  return (
    <section ref={root} className="mt-28 md:mt-36">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="pf-section-no">02 / {t('portfolio.index.label')}</span>
          <h2 className="mt-3 whitespace-nowrap font-display text-4xl font-black leading-none md:text-6xl">
            {t('portfolio.index.all', { count: projects.length })}
          </h2>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => applyFilter(e.target.value, tag)}
          placeholder={t('portfolio.searchPlaceholder')}
          aria-label={t('portfolio.searchLabel')}
          className="w-full border-b border-bone/25 bg-transparent pb-1 font-mono text-xs tracking-wider outline-none transition-colors placeholder:text-bone/45 focus:border-gold md:w-72"
        />
      </div>

      <div role="group" aria-label={t('portfolio.index.tagsLabel')} className="mt-6 flex flex-wrap gap-2">
        {TAGS.map((name) => (
          <button key={name} type="button" className="pf-tag-chip" aria-pressed={tag === name} onClick={() => applyFilter(query, tag === name ? null : name)}>
            {t(TAG_LABEL[name])}
          </button>
        ))}
      </div>

      {!rows.length && (
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.25em] text-bone/60">
          {t('portfolio.noMatch', { query })}
        </p>
      )}

      <div className="pf-columns">
        <nav aria-label={t('portfolio.index.listLabel')} onKeyDown={onListKeyDown}>
          {groups.map((group) => {
            if (group.phase !== 'chaos-era') {
              return (
                <div key={group.phase} className="pf-group">
                  <h3 className="pf-group-head">{t(group.heading)}</h3>
                  <ul>{group.items.map(row)}</ul>
                </div>
              )
            }
            return (
              <details
                key={group.phase}
                className="pf-group"
                open={isEarlierOpen}
                onToggle={(e) => {
                  // Fires for React's own changes too; only the reader's differ from the state.
                  if (e.currentTarget.open === isEarlierOpen) return
                  setOpenedByReader(e.currentTarget.open)
                  setOpenedByFilter(false)
                }}
              >
                <summary className="pf-group-head">{t(group.heading)}</summary>
                {/* People keep asking what the security work was, so the group answers first. */}
                <p className="pf-group-note">{t('portfolio.index.offsecNote')}</p>
                <ul>{group.items.map(row)}</ul>
              </details>
            )
          })}
        </nav>
        {hasPane && (
          <aside ref={setPane} className="pf-pane" aria-label={shown.title} data-plate-pointer>
            <PaneContent project={shown} playing={isWide === true && isPaneOnScreen} />
          </aside>
        )}
      </div>
    </section>
  )
}
