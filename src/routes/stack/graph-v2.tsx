import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Pause, Play } from 'lucide-react'
import type { Depth, Tech } from './data'
import { prefersReducedMotion } from '../../lib/motion'
import { BUILDS, COUSED, HUB_OF, SHIPS_IN, SLAB_H, buildTowers, layoutTowers, threadPath, type ChipAnchor, type Slab, type Tower } from './graph-v2-layout'

const DEPTHS: Depth[] = ['daily', 'comfortable', 'dabbling']
const DEPTH_KEY: Record<Depth, string> = { daily: 'stack.depthDaily', comfortable: 'stack.depthComfortable', dabbling: 'stack.depthDabbling' }
const BUILD_BY_SLUG = new Map(BUILDS.map((b) => [b.slug, b]))

// Below this width a column cannot hold a tool name at 12px, so the stacks give way to the list.
// The min-[1200px] classes in the markup are the same number.
const WIDE = 1200
const TOUR_MS = 4200
const TOUR_REST_MS = 2200

type Focus = { kind: 'project' | 'tool' | 'hub'; id: string }
type Lit = { primary: Set<string>; secondary: Set<string>; projects: Set<string>; hub: string | null }
type SlabState = 'idle' | 'primary' | 'secondary' | 'live' | 'dim'
type ChipState = 'idle' | 'on' | 'near' | 'dim'

const NONE = new Set<string>()
const same = (a: Focus | null, b: Focus) => a?.kind === b.kind && a.id === b.id

function litFor(focus: Focus | null): Lit | null {
  if (!focus) return null
  if (focus.kind === 'project') return { primary: new Set(BUILD_BY_SLUG.get(focus.id)?.tools), secondary: NONE, projects: new Set([focus.id]), hub: null }
  if (focus.kind === 'tool')
    return { primary: new Set([focus.id]), secondary: COUSED.get(focus.id) ?? NONE, projects: new Set(SHIPS_IN.get(focus.id)), hub: null }
  const touching = BUILDS.filter((b) => b.tools.some((tool) => HUB_OF.get(tool) === focus.id)).map((b) => b.slug)
  return { primary: NONE, secondary: NONE, projects: new Set(touching), hub: focus.id }
}

const slabState = (slab: Slab, lit: Lit | null): SlabState =>
  !lit ? 'idle' : lit.primary.has(slab.id) ? 'primary' : lit.secondary.has(slab.id) ? 'secondary' : lit.hub === slab.hub ? 'live' : 'dim'

const chipState = (slug: string, lit: Lit | null): ChipState => (!lit ? 'idle' : !lit.projects.has(slug) ? 'dim' : lit.hub ? 'near' : 'on')

// Brand colours too dark to read on charcoal (and the mono brands) draw in the text colour instead.
function inkFor(tech: Tech) {
  if (tech.mono) return 'currentColor'
  const n = parseInt(tech.icon.hex, 16)
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
  return lum < 0.3 ? 'currentColor' : `#${tech.icon.hex}`
}

// Depth reads three ways at once: thickness, weight, and fill (gold, plain, dashed outline).
const SLAB_BASE =
  'flex items-center gap-1.5 rounded-[5px] border text-left leading-[1.05] transition-[transform,opacity,filter,background-color,border-color,color,box-shadow] duration-300 ease-out'
const SLAB_WEIGHT: Record<Depth, string> = { daily: 'font-semibold', comfortable: 'font-medium', dabbling: 'font-normal' }
// the inset bottom edge gives each slab a visible thickness, so a pile reads as blocks, not table rows
const SLAB_FILL: Record<Depth, string> = {
  daily: 'bg-gold/25 text-charcoal shadow-[inset_0_-3px_0_rgba(154,112,32,0.3)] dark:text-bone',
  comfortable:
    'bg-white/60 text-charcoal shadow-[inset_0_-2px_0_rgba(26,26,26,0.08)] dark:bg-bone/[0.07] dark:text-bone dark:shadow-[inset_0_-2px_0_rgba(0,0,0,0.4)]',
  dabbling: 'text-charcoal dark:text-bone',
}
const SLAB_EDGE: Record<Depth, string> = {
  daily: 'border-gold/80',
  comfortable: 'border-charcoal/20 dark:border-bone/20',
  dabbling: 'border-dashed border-charcoal/40 dark:border-bone/40',
}
const SLAB_LOOK: Record<SlabState, (size: Depth) => string> = {
  idle: (size) => `${SLAB_FILL[size]} ${SLAB_EDGE[size]}`,
  live: (size) => `${SLAB_FILL[size]} ${SLAB_EDGE[size]} -translate-y-1.5`,
  // 0.64 keeps the dimmed names at 4.5:1; the grayscale carries the rest of the step back
  dim: (size) => `${SLAB_FILL[size]} ${SLAB_EDGE[size]} opacity-[0.64] grayscale`,
  // a neighbour keeps its own depth fill and takes a gold outline
  secondary: (size) => `${SLAB_FILL[size]} border-[#9a7020] ring-1 ring-[#9a7020] dark:border-gold dark:ring-gold`,
  primary: () => 'scale-[1.05] border-gold bg-gold text-charcoal shadow-[0_8px_20px_-8px_rgba(212,160,60,0.8)]',
}
const slabClass = (size: Depth, state: SlabState) => `${SLAB_BASE} ${SLAB_WEIGHT[size]} ${SLAB_LOOK[state](size)}`

const CHIP_BASE =
  'relative cursor-pointer overflow-hidden rounded-full border px-2.5 py-1 font-mono text-[12px] leading-none tracking-[0.04em] transition-[opacity,background-color,border-color,color,box-shadow] duration-300'
// Opaque fills: threads from the upper rows pass behind the chips below them. A dimmed chip
// fades its ink, not its opacity, so it stays opaque too (0.65 ink still clears 4.5:1).
const CHIP_PLAIN = 'bg-bone text-charcoal dark:bg-charcoal dark:text-bone'
const CHIP_LOOK: Record<ChipState, string> = {
  idle: `${CHIP_PLAIN} border-charcoal/30 hover:border-charcoal/60 dark:border-bone/30 dark:hover:border-bone/60`,
  on: 'border-gold bg-gold text-charcoal',
  near: `${CHIP_PLAIN} border-[#9a7020] ring-1 ring-[#9a7020] dark:border-gold dark:ring-gold`,
  dim: 'border-charcoal/20 bg-bone text-charcoal/65 dark:border-bone/20 dark:bg-charcoal dark:text-bone/65',
}

function SlabFace({ slab, lit, icon }: { slab: Slab; lit: boolean; icon: number }) {
  return (
    <>
      {slab.tech && (
        <svg viewBox="0 0 24 24" aria-hidden className="shrink-0" style={{ width: icon, height: icon }}>
          <path d={slab.tech.icon.path} fill={lit ? 'currentColor' : inkFor(slab.tech)} />
        </svg>
      )}
      {slab.Glyph && <slab.Glyph aria-hidden className="shrink-0" size={icon} strokeWidth={2} />}
      <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{slab.label}</span>
    </>
  )
}

// The key is three real slabs, so the legend and the thing it explains look the same.
function DepthKey({ t, scale }: { t: TFunction; scale: number }) {
  return (
    <ul className="flex items-end gap-1.5">
      {DEPTHS.map((d) => (
        <li key={d} className={`${slabClass(d, 'idle')} px-2.5 text-[12px]`} style={{ height: Math.round(SLAB_H[d] * scale) }}>
          {t(DEPTH_KEY[d])}
        </li>
      ))}
    </ul>
  )
}

// Sits right above the chips, where no thread crosses it: the invitation to pick a project, then
// what the lit thing is. The block keeps three lines so the chips never shift under it.
function Caption({ focus, towers, t, roomy }: { focus: Focus | null; towers: Tower[]; t: TFunction; roomy: boolean }) {
  let name = ''
  let detail = ''
  if (focus?.kind === 'project') {
    name = BUILD_BY_SLUG.get(focus.id)!.name
    detail = t(`stack.projects.${focus.id}`)
  } else if (focus?.kind === 'hub') {
    const tower = towers.find((tw) => tw.hub === focus.id)!
    const counts = DEPTHS.map((d) => [tower.slabs.filter((s) => s.depth === d).length, d] as const)
    name = tower.label
    detail = [tower.note, ...counts.filter(([n]) => n > 0).map(([n, d]) => `${n} ${t(DEPTH_KEY[d])}`)].join(' · ')
  } else if (focus) {
    const tower = towers.find((tw) => tw.slabs.some((s) => s.id === focus.id))!
    const slab = tower.slabs.find((s) => s.id === focus.id)!
    name = slab.label
    detail = [tower.label, slab.depth && t(DEPTH_KEY[slab.depth])].filter(Boolean).join(' · ')
  }
  return (
    <div aria-hidden className={`flex items-end ${roomy ? 'min-h-[5.5rem]' : 'min-h-[4.25rem]'}`}>
      {focus ? (
        <p className={`leading-snug text-charcoal/80 dark:text-bone/80 ${roomy ? 'text-[16px]' : 'text-[14px]'}`}>
          <strong className={`mr-2.5 font-display font-black leading-none text-charcoal dark:text-bone ${roomy ? 'text-[30px]' : 'text-[20px]'}`}>{name}</strong>
          {detail}
        </p>
      ) : (
        <p className="font-mono text-[12px] uppercase leading-snug tracking-[0.14em] text-charcoal/70 dark:text-bone/70">{t('stack.graphPick')}</p>
      )}
    </div>
  )
}

export default function StackGraphV2() {
  const { t } = useTranslation()
  const towers = useMemo(() => buildTowers((key) => t(key)), [t])
  const rootRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const chipRefs = useRef(new Map<string, HTMLElement>())
  const tourAt = useRef(-1)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [chipAt, setChipAt] = useState<Record<string, ChipAnchor>>({})
  const [hover, setHover] = useState<Focus | null>(null)
  const [pinned, setPinned] = useState<Focus | null>(null)
  const [tourOn, setTourOn] = useState(() => !prefersReducedMotion())
  const [tourStep, setTourStep] = useState<number | null>(null)
  const [entered, setEntered] = useState(false)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    const measure = () => setSize({ w: rootRef.current?.clientWidth ?? 0, h: window.innerHeight })
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPinned(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const layout = useMemo(() => (size.w >= WIDE ? layoutTowers(towers, size.w, size.h) : null), [size, towers])
  const ready = layout !== null

  // Threads start at the chips, which the browser lays out. Their text widens when the web font
  // swaps in, so the positions are read again once fonts are ready.
  useLayoutEffect(() => {
    const scene = sceneRef.current
    if (!scene || !layout) return
    let live = true
    const measure = () => {
      if (!live) return
      const origin = scene.getBoundingClientRect()
      const next: Record<string, ChipAnchor> = {}
      chipRefs.current.forEach((el, slug) => {
        const r = el.getBoundingClientRect()
        next[slug] = { x: r.left + r.width / 2 - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top }
      })
      setChipAt(next)
    }
    measure()
    document.fonts?.ready.then(measure)
    return () => {
      live = false
    }
  }, [layout, t])

  // Slabs fall in bottom-up, one stack after the next, and squash as they land.
  useGSAP(
    () => {
      if (!ready) return
      if (prefersReducedMotion()) {
        setEntered(true)
        return
      }
      const tl = gsap.timeline({ onComplete: () => setEntered(true) })
      tl.from('[data-ground]', { scaleX: 0, transformOrigin: '0 50%', duration: 0.7, ease: 'power2.out' }, 0)
      tl.from('[data-rise]', { opacity: 0, y: 14, duration: 0.5, ease: 'power2.out', stagger: 0.06 }, 0)
      tl.from('[data-plinth]', { opacity: 0, y: 8, duration: 0.4, ease: 'power2.out', stagger: 0.08 }, 0.15)
      gsap.utils.toArray<HTMLElement>('[data-drop]').forEach((el) => {
        const at = 0.2 + Number(el.dataset.tower) * 0.08 + Number(el.dataset.row) * 0.04
        tl.fromTo(el, { y: -90, opacity: 0 }, { y: 0, opacity: 1, duration: 0.34, ease: 'power2.in' }, at)
        tl.to(
          el,
          {
            transformOrigin: '50% 100%',
            keyframes: [
              { scaleY: 0.76, scaleX: 1.05, duration: 0.07, ease: 'power1.out' },
              { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1.1, 0.5)' },
            ],
          },
          at + 0.34,
        )
      })
      // chips fade without moving: the threads read their positions
      tl.from('[data-chips]', { opacity: 0, duration: 0.5 }, 0.9)
      // a leftover transform would trap a lit slab's z-index under the threads
      tl.set('[data-drop]', { clearProps: 'transform,opacity' })
    },
    { scope: sceneRef, dependencies: [ready] },
  )

  // With nothing hovered or pinned, the stacks walk through the projects on their own.
  useEffect(() => {
    if (!tourOn || !entered || !ready || hover || pinned) return
    let timer = window.setTimeout(function advance() {
      tourAt.current = (tourAt.current + 1) % BUILDS.length
      setTourStep(tourAt.current)
      timer = window.setTimeout(advance, TOUR_MS)
    }, TOUR_REST_MS)
    return () => window.clearTimeout(timer)
  }, [tourOn, entered, ready, hover, pinned])

  const tourFocus: Focus | null = tourOn && ready && tourStep !== null ? { kind: 'project', id: BUILDS[tourStep].slug } : null
  const touring = !hover && !pinned && tourFocus !== null
  const focus = hover ?? pinned ?? tourFocus
  const lit = litFor(focus)

  const edges =
    focus?.kind === 'project'
      ? (BUILD_BY_SLUG.get(focus.id)?.tools ?? []).map((tool) => ({ slug: focus.id, tool }))
      : focus?.kind === 'tool'
        ? (SHIPS_IN.get(focus.id) ?? []).map((slug) => ({ slug, tool: focus.id }))
        : []
  const threadKey = ready && focus ? `${focus.kind}:${focus.id}` : ''

  // Threads draw out from whatever was picked: down from a project chip, or up from a tool's slab.
  useGSAP(
    () => {
      if (!threadKey || prefersReducedMotion()) return
      const fromSlab = threadKey.startsWith('tool')
      // The paths are normalised to pathLength 1, so every offset is a fraction of a pixel:
      // gsap's default px rounding would snap the whole draw to one frame.
      gsap.fromTo(
        '[data-thread]',
        { strokeDashoffset: fromSlab ? -1 : 1 },
        { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out', stagger: 0.03, autoRound: false },
      )
      // a short bright dash keeps running along each thread, brightening as it nears the far end
      gsap.fromTo(
        '[data-comet]',
        { strokeDashoffset: fromSlab ? -1 : 0.05, opacity: 0 },
        { strokeDashoffset: fromSlab ? 0.05 : -1, opacity: 1, duration: 1.4, ease: 'none', autoRound: false, repeat: -1, repeatDelay: 0.6, delay: 0.5, stagger: 0.06 },
      )
      if (touring) gsap.fromTo('[data-tour-bar]', { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: TOUR_MS / 1000, ease: 'none' })
    },
    { scope: sceneRef, dependencies: [threadKey, touring, size], revertOnUpdate: true },
  )

  const enter = (f: Focus) => () => {
    setHover(f)
    setTourStep(null)
  }
  const leave = () => setHover(null)
  const togglePin = (f: Focus) => () => {
    setPinned((p) => (same(p, f) ? null : f))
    setTourStep(null)
  }
  const focusProps = (f: Focus) => ({
    'aria-pressed': same(pinned, f),
    onMouseEnter: enter(f),
    onMouseLeave: leave,
    onFocus: enter(f),
    onBlur: leave,
    onClick: togglePin(f),
  })

  const slabLabel = (slab: Slab) => {
    const ships = (SHIPS_IN.get(slab.id) ?? []).map((slug) => BUILD_BY_SLUG.get(slug)!.name)
    return [slab.label, slab.depth && t(DEPTH_KEY[slab.depth]), ships.length && t('stack.graphUsedIn', { projects: ships.join(', ') })]
      .filter(Boolean)
      .join(', ')
  }

  const chips = (withRefs: boolean) =>
    BUILDS.map((b) => {
      const f: Focus = { kind: 'project', id: b.slug }
      const state = chipState(b.slug, lit)
      const arriving = state === 'on' && focus?.kind === 'tool' && !reduced
      return (
        <button
          key={b.slug}
          type="button"
          ref={withRefs ? (el) => void (el ? chipRefs.current.set(b.slug, el) : chipRefs.current.delete(b.slug)) : undefined}
          aria-label={`${b.name}: ${t(`stack.projects.${b.slug}`)}`}
          {...focusProps(f)}
          className={`${CHIP_BASE} ${CHIP_LOOK[state]} ${same(pinned, f) ? 'shadow-[0_0_0_2px_var(--color-bone),0_0_0_4px_var(--color-gold)] dark:shadow-[0_0_0_2px_var(--color-charcoal),0_0_0_4px_var(--color-gold)]' : ''}`}
          style={{ transitionDelay: arriving ? '0.3s' : undefined }}
        >
          {b.name}
          {withRefs && touring && state === 'on' && <span data-tour-bar aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-charcoal/45" />}
        </button>
      )
    })

  const tourToggle = !reduced && (
    <button
      type="button"
      onClick={() => {
        setTourOn((on) => !on)
        setTourStep(null)
      }}
      aria-label={t(tourOn ? 'stack.graphTourPause' : 'stack.graphTourPlay')}
      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-charcoal/30 text-charcoal transition-colors hover:border-charcoal/60 dark:border-bone/30 dark:text-bone dark:hover:border-bone/60"
    >
      {tourOn ? <Pause aria-hidden size={11} strokeWidth={2.5} /> : <Play aria-hidden size={11} strokeWidth={2.5} />}
    </button>
  )

  const scale = layout?.scale ?? 1
  const nameSize = (d: Depth) => (scale >= 1.2 ? 14 : 13) + (d === 'daily' ? 1 : d === 'dabbling' ? -1 : 0)
  const iconSize = (d: Depth) => Math.round((d === 'daily' ? 18 : d === 'comfortable' ? 15 : 13) * (scale >= 1.2 ? 1.15 : 1))
  const hubSize = size.w >= 1500 ? 22 : 18

  return (
    <div ref={rootRef} className="relative min-h-screen w-full overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-charcoal/[0.06] dark:text-bone/[0.06] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:34px_34px]"
      />

      {/* wide screens: the stacks */}
      <div
        ref={sceneRef}
        className="relative hidden min-[1200px]:block"
        style={{ height: layout?.height }}
        onClick={(e) => e.target === e.currentTarget && setPinned(null)}
      >
        {layout && (
          <>
            <svg aria-hidden className="pointer-events-none absolute inset-0 z-[5] h-full w-full overflow-visible text-[#9a7020] dark:text-gold">
              {edges.map(({ slug, tool }) => {
                const chip = chipAt[slug]
                const slab = layout.placed.find((p) => p.slab.id === tool)
                if (!chip || !slab) return null
                const d = threadPath(chip, slab)
                return (
                  <g key={`${slug}>${tool}`} fill="none" stroke="currentColor" strokeLinecap="round">
                    <path data-thread d={d} pathLength={1} strokeDasharray={1} strokeWidth={1.5} opacity={0.9} />
                    <path data-comet d={d} pathLength={1} strokeDasharray="0.05 3" strokeWidth={3.5} style={{ opacity: 0 }} />
                  </g>
                )
              })}
            </svg>

            <div className="pointer-events-none absolute" style={{ left: layout.left, top: 96, width: layout.titleW }}>
              <h1 data-rise className="font-display text-4xl font-black text-charcoal dark:text-bone">
                技 {t('stack.title')}
              </h1>
              <p data-rise className="mt-3 text-[15px] leading-snug text-charcoal/80 dark:text-bone/80">
                {t('stack.graphLede')}
              </p>
              <div data-rise className="mt-4">
                <DepthKey t={t} scale={scale} />
              </div>
            </div>

            <div data-chips className="absolute z-10" style={{ left: layout.chips.left, top: 88, width: layout.chips.width }}>
              <Caption focus={focus} towers={towers} t={t} roomy={layout.chips.width >= 440} />
              <div role="group" aria-label={t('stack.graphPick')} className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2">
                {chips(true)}
                {tourToggle}
              </div>
            </div>

            <div
              data-ground
              aria-hidden
              className="pointer-events-none absolute h-px bg-charcoal/30 dark:bg-bone/30"
              style={{ left: layout.left - 14, top: layout.ground + 2, width: layout.right - layout.left + 28 }}
            />

            {towers.map((tower, ti) => {
              const at = layout.towers[ti]
              const f: Focus = { kind: 'hub', id: tower.hub }
              const hubLit = lit?.hub === tower.hub
              return (
                <Fragment key={tower.hub}>
                  <button
                    type="button"
                    data-plinth
                    {...focusProps(f)}
                    className="absolute cursor-pointer text-left"
                    style={{ left: at.x, top: layout.ground + 2, width: at.w, paddingTop: 10 }}
                  >
                    <span
                      aria-hidden
                      className={`absolute left-0 top-0 h-[3px] w-full origin-left bg-gold transition-transform duration-300 ${hubLit ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                    <span className="block font-display font-black leading-[1.05] text-charcoal dark:text-bone" style={{ fontSize: hubSize }}>
                      {tower.label}
                    </span>
                    <span className="mt-1 line-clamp-3 text-[12px] leading-[1.25] text-charcoal/70 dark:text-bone/70">{tower.note}</span>
                  </button>
                  {layout.placed
                    .filter((p) => p.tower === ti)
                    .map((p) => {
                      const state = slabState(p.slab, lit)
                      // a lit slab waits for its thread; a lifted stack ripples from the ground up
                      const delay = reduced ? 0 : state === 'primary' && focus?.kind === 'project' ? 0.28 : state === 'live' ? p.row * 0.025 : 0
                      return (
                        <div
                          key={p.slab.id}
                          data-drop
                          data-tower={ti}
                          data-row={p.row}
                          className="absolute"
                          style={{ left: p.x, top: p.y, width: p.w, height: p.h, zIndex: state === 'primary' ? 10 : undefined }}
                        >
                          <button
                            type="button"
                            aria-label={slabLabel(p.slab)}
                            {...focusProps({ kind: 'tool', id: p.slab.id })}
                            className={`${slabClass(p.slab.size, state)} h-full w-full cursor-pointer`}
                            style={{
                              // a long name (pre-registration and its translations) wraps to two lines, so it steps down a size
                              fontSize: Math.max(12, nameSize(p.slab.size) - (p.slab.label.length > 12 ? 1 : 0)),
                              paddingInline: p.w > 140 ? 12 : 6,
                              transitionDelay: delay ? `${delay}s` : undefined,
                            }}
                          >
                            <SlabFace slab={p.slab} lit={state === 'primary'} icon={iconSize(p.slab.size)} />
                          </button>
                        </div>
                      )
                    })}
                </Fragment>
              )
            })}
          </>
        )}
      </div>

      {/* phones and narrow windows: the same stacks as a list, most-used first */}
      <div className="relative z-10 px-4 pb-32 pt-24 min-[1200px]:hidden sm:px-8">
        <h1 className="font-display text-3xl font-black text-charcoal dark:text-bone">技 {t('stack.title')}</h1>
        <p className="mt-2 max-w-md text-[15px] leading-snug text-charcoal/80 dark:text-bone/80">{t('stack.graphLede')}</p>
        <div className="mt-4">
          <DepthKey t={t} scale={1} />
        </div>

        <div className="mt-4">
          <Caption focus={focus} towers={towers} t={t} roomy={false} />
        </div>
        <div role="group" aria-label={t('stack.graphPick')} className="mt-3 flex flex-wrap gap-x-1.5 gap-y-2">
          {chips(false)}
        </div>

        <div className="mt-9 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {[...towers].reverse().map((tower) => (
            <section key={tower.hub}>
              <h2 className="border-t-[3px] border-gold pt-2 font-display text-2xl font-black leading-tight text-charcoal dark:text-bone">{tower.label}</h2>
              <p className="mt-0.5 text-[13px] text-charcoal/70 dark:text-bone/70">{tower.note}</p>
              <ul className="mt-3 grid grid-cols-2 items-start gap-1.5">
                {tower.slabs.map((slab) => {
                  const state = slabState(slab, lit)
                  return (
                    <li key={slab.id} className={`${slabClass(slab.size, state)} px-2 text-[13px]`} style={{ height: SLAB_H[slab.size] }}>
                      <SlabFace slab={slab} lit={state === 'primary'} icon={slab.size === 'daily' ? 18 : 15} />
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
