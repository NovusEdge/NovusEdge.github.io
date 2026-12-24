import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight } from '../../components/icons'
import { projects, type Project } from '../../content/projects'
import { hasPage } from './content'
import { prefersReducedMotion } from '../../lib/motion'
import { useLocalePath } from '../../i18n/use-locale-path'
import { useLocale } from '../../i18n/context'
import { techRef } from '../../lib/tech-icons'
import { SiIcon } from '../../components/project-header'
import { COVERS } from './shelf-covers'
import { ARROW, OutArrow, PHASE_LABEL, flagships } from './shelf'

gsap.registerPlugin(ScrollTrigger)

type Kind = Project['kind']

// The site leads with agent work and offsec is where it started, so the columns keep this order whatever their sizes.
// A Record, so a kind added to projects.ts fails to compile here until it is given a place and a name.
const KIND_INFO: Record<Kind, { place: number; label: string }> = {
  'agent infra': { place: 1, label: 'portfolio.kind.agentInfra' },
  'claude code tools': { place: 2, label: 'portfolio.kind.claudeCodeTools' },
  systems: { place: 3, label: 'portfolio.kind.systems' },
  offsec: { place: 4, label: 'portfolio.kind.offsec' },
  contrib: { place: 5, label: 'portfolio.kind.contrib' },
  toys: { place: 6, label: 'portfolio.kind.toys' },
  models: { place: 7, label: 'portfolio.kind.models' },
}
const KINDS = (Object.keys(KIND_INFO) as Kind[])
  .sort((a, b) => KIND_INFO[a].place - KIND_INFO[b].place)
  .map((kind) => [kind, projects.filter((p) => p.kind === kind)] as const)
const LONGEST_KIND = Math.max(...KINDS.map(([, items]) => items.length))
// Matches the 1024px breakpoint in shelf.css where the board of columns and its hover preview take over.
const BOARD_QUERY = '(min-width: 1024px)'
const PHASES = Object.keys(PHASE_LABEL) as Project['phase'][]

// Substring, not the blog's fuzzy match: the search dims what misses, and a subsequence match on a whole description lets nearly everything through.
// A project is found by its kind and status in English or in the reader's language.
function matches(p: Project, q: string, t: TFunction) {
  const words = [p.title, p.lang, p.kind, t(KIND_INFO[p.kind].label), p.phase.replace('-', ' '), t(PHASE_LABEL[p.phase]), ...p.tech, p.description]
  return words.join(' ').toLowerCase().includes(q)
}

// `expanded` is for a link that opens a panel before it navigates; left undefined, no aria-expanded is written.
function ProjectLink({ p, className, expanded, children }: { p: Project; className?: string; expanded?: boolean; children: ReactNode }) {
  const lp = useLocalePath()
  if (hasPage(p.slug)) return <Link to={lp(`/portfolio/${p.slug}`)} className={className} aria-expanded={expanded}>{children}</Link>
  const href = p.links[0]?.href
  if (!href) return <div className={className}>{children}</div>
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-expanded={expanded}>{children}</a>
}

// Project descriptions are English in every locale, as the detail pages are.
function useCopyLang() {
  return useLocale().default ? undefined : 'en'
}

function Entry({ p, expanded }: { p: Project; expanded?: boolean }) {
  const copyLang = useCopyLang()
  return (
    <ProjectLink
      p={p}
      expanded={expanded}
      className="pf-entry group grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-baseline gap-x-2.5 border-b border-bone/10 py-2 transition-colors hover:bg-bone/[0.04] md:py-2.5 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:py-[9px]"
    >
      <i aria-hidden="true" className="pf-mark self-center" data-phase={p.phase} />
      <span className="pf-entry-name flex min-w-0 items-baseline gap-2 font-display text-[17px] font-black text-bone transition-colors group-hover:text-gold group-focus-visible:text-gold lg:text-[15px]">
        <span className="truncate">{p.title}</span>
        {p.slug in COVERS && <i aria-hidden="true" className="pf-swatch" data-slug={p.slug} />}
      </span>
      <span className="font-mono text-[11px] tabular-nums text-bone/55">{p.year}</span>
      <span aria-hidden="true" className="pf-entry-caret font-mono text-[15px] leading-none text-bone/55 lg:hidden">+</span>
      {/* Sighted readers get this from the preview or the expanded row; it stays in the link's name for screen readers. */}
      <span className="sr-only" lang={copyLang}>{p.description}</span>
    </ProjectLink>
  )
}

function Expansion({ p, isOpen }: { p: Project; isOpen: boolean }) {
  const { t } = useTranslation()
  const copyLang = useCopyLang()
  return (
    // 0fr is inline and never changes here: GSAP tweens from the inline value (the computed one is in pixels), and React leaves an unchanged style alone.
    <div className="pf-expand" data-slug={p.slug} inert={!isOpen} style={{ gridTemplateRows: '0fr' }}>
      <div>
        <div className="border-b border-bone/10 pb-4 pl-[17px] pt-3">
          <p className="text-sm leading-relaxed text-bone/65" lang={copyLang}>{p.description}</p>
          <TechChips tech={p.tech} className="mt-3" />
          {(hasPage(p.slug) || p.links[0]) && (
            <ProjectLink
              p={p}
              className="mt-3 inline-flex min-h-10 items-center gap-2 border border-gold/70 bg-gold/10 px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-gold"
            >
              {t('portfolio.index.open')} {hasPage(p.slug) ? <ArrowRight className={ARROW} /> : <OutArrow />}
            </ProjectLink>
          )}
        </div>
      </div>
    </div>
  )
}

// Several brand marks are black or near-black (Rust, MCP, Expo) and vanish on the charcoal strip, so those draw in bone.
function brandOnDark(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance < 0.18 ? 'var(--color-bone)' : `#${hex}`
}

function TechChips({ tech, className = '' }: { tech: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {tech.map((name) => {
        const icon = techRef(name).icon
        return (
          <li key={name} className="pf-tech" style={icon ? { ['--brand' as string]: brandOnDark(icon.hex) } : undefined}>
            {icon && <SiIcon path={icon.path} className="h-[18px] w-[18px] shrink-0" />}
            {name}
          </li>
        )
      })}
    </ul>
  )
}

function Peek({ p }: { p: Project }) {
  const { t } = useTranslation()
  const lp = useLocalePath()
  const copyLang = useCopyLang()
  const opens = hasPage(p.slug) ? <><ArrowRight className={ARROW} /> {lp(`/portfolio/${p.slug}`)}</> : p.links[0] ? <><OutArrow /> {p.links[0].label}</> : null
  return (
    // Preview only: a link in here could not be reached without crossing other rows, and each of those would replace it.
    <aside className="pf-peek max-lg:hidden" aria-hidden="true">
      <div className="flex h-full flex-col">
        <p className="font-mono text-[13px] uppercase tracking-[0.18em] text-gold">
          {t(PHASE_LABEL[p.phase])} · {p.year}{p.lang && ` · ${p.lang}`}
        </p>
        <h3 className="mt-3 flex items-baseline gap-3 whitespace-nowrap font-display text-[44px] font-black leading-none">
          {p.title}
          {p.jp && <span lang="ja" className="text-2xl font-normal text-bone/45">{p.jp}</span>}
          {p.slug in COVERS && <i className="pf-swatch" data-slug={p.slug} />}
        </h3>
        {opens && <p className="mt-auto flex items-center gap-1.5 pt-6 font-mono text-[13px] tracking-[0.08em] text-bone/65">{opens}</p>}
      </div>
      <p className="line-clamp-5 text-[18px] leading-[1.6] text-bone/85" lang={copyLang}>{p.description}</p>
      <div>
        <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.18em] text-bone/55">{t('portfolio.builtWith')}</p>
        <TechChips tech={p.tech} />
      </div>
      <i className="pf-crop left-0 top-0 border-l border-t" />
      <i className="pf-crop bottom-0 right-0 border-b border-r" />
    </aside>
  )
}

/* Every project at once, one column per kind. On wide screens every column
   shows and hovering a name previews it in the strip underneath; below that the
   chips switch one kind in and a row opens on its first tap. */
export function KindIndex() {
  const { t } = useTranslation()
  const root = useRef<HTMLElement>(null)
  const [kind, setKind] = useState<Kind>(KINDS[0][0])
  const [peeked, setPeeked] = useState(KINDS[0][1][0])
  // The strip sits under the board, so the pointer crosses other rows on its way to the tech icons.
  // A row has to hold the pointer briefly before it replaces the preview, so passing over one does not.
  const peekTimer = useRef<number | undefined>(undefined)
  const cancelPeek = () => window.clearTimeout(peekTimer.current)
  const peekSoon = (p: Project) => {
    cancelPeek()
    peekTimer.current = window.setTimeout(() => setPeeked(p), 90)
  }
  const [expanded, setExpanded] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const cascadedKind = useRef<Kind | null>(null)

  const query = q.trim().toLowerCase()
  const isLit = (p: Project) => !query || matches(p, query, t)
  const noneLit = query !== '' && !projects.some(isLit)

  // False until mounted, so the prerendered rows carry no aria-expanded and hydration matches.
  const [rowsExpand, setRowsExpand] = useState(false)
  useEffect(() => {
    const board = matchMedia(BOARD_QUERY)
    const sync = () => setRowsExpand(!board.matches)
    sync()
    board.addEventListener('change', sync)
    return () => board.removeEventListener('change', sync)
  }, [])

  // Below the board's breakpoint nothing can hover, so the first tap opens the row and only the second follows its link.
  const expandBeforeFollowing = (e: MouseEvent<HTMLLIElement>, slug: string) => {
    if (!rowsExpand || expanded === slug || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    setExpanded(slug)
  }

  useGSAP(() => {
    const duration = prefersReducedMotion() ? 0 : 0.35
    for (const panel of gsap.utils.toArray<HTMLElement>('.pf-expand', root.current)) {
      gsap.to(panel, { gridTemplateRows: panel.dataset.slug === expanded ? '1fr' : '0fr', duration, ease: 'power2.out', overwrite: true })
    }
  }, { scope: root, dependencies: [expanded] })

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const visible = gsap.utils.toArray<HTMLElement>('.pf-entry', root.current).filter((entry) => entry.offsetParent)
    // The first cascade waits for the section to scroll in; a chip switch plays at once. Compared by kind, not by a run count, because StrictMode runs the mount twice.
    const isSwitch = cascadedKind.current !== null && cascadedKind.current !== kind
    cascadedKind.current = kind
    gsap.from(visible, {
      opacity: 0,
      y: 10,
      duration: 0.4,
      ease: 'power2.out',
      stagger: 0.016,
      scrollTrigger: isSwitch ? undefined : { trigger: root.current, start: 'top 80%', once: true },
    })
  }, { scope: root, dependencies: [kind], revertOnUpdate: true })

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo('.pf-peek > :not(.pf-crop)', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', stagger: 0.03, overwrite: true })
  }, { scope: root, dependencies: [peeked] })

  return (
    <section ref={root} className="mt-28 md:mt-36">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="pf-section-no">02 / {t('portfolio.index.label')}</span>
          <h2 className="mt-3 whitespace-nowrap font-display text-4xl font-black leading-none md:text-6xl">
            {t('portfolio.index.all', { count: projects.length })}
          </h2>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('portfolio.searchPlaceholder')}
            aria-label={t('portfolio.searchLabel')}
            className="w-full border-b border-bone/25 bg-transparent pb-1 font-mono text-xs tracking-wider outline-none transition-colors placeholder:text-bone/45 focus:border-gold md:w-72"
          />
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-bone/55">
            {PHASES.map((phase) => (
              <li key={phase} className="flex items-center gap-1.5">
                <i aria-hidden="true" className="pf-mark" data-phase={phase} />
                {t(PHASE_LABEL[phase])}
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              <i aria-hidden="true" className="pf-swatch" data-slug={flagships[0].slug} />
              {t('portfolio.index.onShelf')}
            </li>
          </ul>
        </div>
      </div>

      {noneLit && (
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.25em] text-bone/60">
          {t('portfolio.noMatch', { query: q })}
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-2 lg:hidden">
        {KINDS.map(([name, items]) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === kind}
            onClick={() => {
              setKind(name)
              setExpanded(null)
            }}
            className="pf-kind-chip"
            style={{ '--share': items.length / LONGEST_KIND } as CSSProperties}
          >
            {t(KIND_INFO[name].label)} <span>{items.length}</span>
          </button>
        ))}
      </div>

      <div className="pf-kinds mt-5 lg:mt-10" style={{ '--kinds': KINDS.length } as CSSProperties}>
        {KINDS.map(([name, items], column) => (
          <section
            key={name}
            aria-label={t('portfolio.index.kindLabel', { kind: t(KIND_INFO[name].label), count: items.length })}
            className={name === kind ? undefined : 'max-lg:hidden'}
            style={{ gridColumn: column + 1 }}
          >
            <h3 className="pf-kind-head max-lg:hidden">{t(KIND_INFO[name].label)}<span>{String(items.length).padStart(2, '0')}</span></h3>
            <ul className="md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-start md:max-lg:gap-x-8">
              {/* People keep asking what the security work was, so the column answers first. It sits in the
                  list because each column is a two-row subgrid (head, list) shared across the board. */}
              {name === 'offsec' && (
                <li className="mb-3 mt-3 max-w-[34ch] text-xs leading-relaxed text-bone/55 md:max-lg:col-span-2">{t('portfolio.kind.offsecNote')}</li>
              )}
              {items.map((p) => (
                <li
                  key={p.slug}
                  data-open={expanded === p.slug || undefined}
                  onPointerEnter={() => peekSoon(p)}
                  onPointerLeave={cancelPeek}
                  onFocus={() => setPeeked(p)}
                  onClickCapture={(e) => expandBeforeFollowing(e, p.slug)}
                  className={`transition-opacity duration-300 ${isLit(p) ? '' : 'opacity-20'}`}
                >
                  <Entry p={p} expanded={rowsExpand ? expanded === p.slug : undefined} />
                  <Expansion p={p} isOpen={expanded === p.slug} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Peek p={peeked} />
    </section>
  )
}
