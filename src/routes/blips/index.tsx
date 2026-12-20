import { useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type Transition } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Dithering } from '@paper-design/shaders-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Meta } from '../../lib/meta'
import { prefersReducedMotion } from '../../lib/motion'
import { useNoWebGL } from '../../lib/webgl'
import { blips, getBlipMediaUrl, type Blip } from '../../lib/blips'
import { Rule, SectionNumber, JPLabel } from '../../components/motifs'
import DecryptedText from '../../components/react-bits/DecryptedText'

gsap.registerPlugin(ScrollTrigger)

// dither noise pattern for card hover
const DITHER_NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

// Sticky rather than fixed: .page-enter carries a transform, which makes a fixed
// child resolve against the whole page, so the canvas spanned the full page
// height and the shader's pixel cap stretched every dither grain. The negative
// margin keeps the layer from pushing the content down.
// The route is prerendered in Node, so the shader starts still and picks up
// speed on mount once the reduced-motion setting can be read.
function DitherBg() {
  const [speed, setSpeed] = useState(0)

  useEffect(() => {
    if (!prefersReducedMotion()) setSpeed(0.1)
  }, [])

  const noWebGL = useNoWebGL()

  return (
    <div className="pointer-events-none sticky top-0 z-0 -mb-[100lvh] h-lvh opacity-[0.06]" aria-hidden>
      {noWebGL ? <img src="/assets/fallback/dither-warp.webp" alt="" className="h-full w-full object-cover" /> : <Dithering
        colorBack="#141414"
        colorFront="#d4a03c"
        shape="warp"
        type="random"
        size={1.8}
        speed={speed}
        style={{ width: '100%', height: '100%' }}
      />}
    </div>
  )
}

// The fill reaches each point on the spine as it crosses 60% of the viewport,
// the reading line the blog's scroll figures use. Each month group owns its
// fill, so the dashed year-gap segments between groups stay unfilled.
function useTimelineMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    (_, contextSafe) => {
      const root = scope.current
      if (!root || prefersReducedMotion()) return

      for (const fill of gsap.utils.toArray<HTMLElement>('[data-spine-fill]', root)) {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: fill.parentElement, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 },
          },
        )
      }

      // Scale 1.14 leaves 7% of overflow on each edge, which covers the ±6% drift.
      for (const media of gsap.utils.toArray<HTMLElement>('[data-parallax]', root)) {
        gsap.fromTo(
          media,
          { yPercent: -6, scale: 1.14 },
          {
            yPercent: 6,
            scale: 1.14,
            ease: 'none',
            scrollTrigger: { trigger: media.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      }

      // Cards reveal through IntersectionObserver rather than ScrollTrigger, like
      // the blog list in lib/reveals.ts, so a missed refresh cannot strand one hidden.
      const entries = gsap.utils.toArray<HTMLElement>('[data-entry]', root)
      gsap.set(gsap.utils.toArray('[data-card]', root), { opacity: 0, y: 24 })
      gsap.set(gsap.utils.toArray('[data-date]', root), { opacity: 0, x: -10 })

      const io = new IntersectionObserver(
        contextSafe!((seen: IntersectionObserverEntry[]) => {
          seen
            .filter((e) => e.isIntersecting)
            .forEach((e, i) => {
              io.unobserve(e.target)
              const q = gsap.utils.selector(e.target)
              const delay = i * 0.08
              gsap.to(q('[data-card]'), { opacity: 1, y: 0, duration: 1, delay, ease: 'power3.out', clearProps: 'transform' })
              gsap.to(q('[data-date]'), { opacity: 1, x: 0, duration: 0.8, delay: delay + 0.1, ease: 'power3.out' })
            })
        }),
        { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
      )
      entries.forEach((entry) => io.observe(entry))
      return () => io.disconnect()
    },
    { scope },
  )
}

const VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov']

function isVideo(filename: string) {
  const ext = filename.split('.').pop()?.toLowerCase() ?? ''
  return VIDEO_EXTENSIONS.includes(ext)
}

// One entry per displayable file across the whole page, in the order the
// timeline reads top to bottom. Text-only blips contribute nothing.
type MediaItem = { blipIndex: number; file: string; src: string; position: number; count: number }

const mediaItems: MediaItem[] = blips.flatMap((blip, blipIndex) => {
  const files = (blip.media ?? []).flatMap((file) => {
    const src = getBlipMediaUrl(file)
    return src ? [{ file, src }] : []
  })
  return files.map((f, position) => ({ blipIndex, ...f, position, count: files.length }))
})

const firstItemOfBlip = (blipIndex: number) => mediaItems.findIndex((m) => m.blipIndex === blipIndex)

// The indices into mediaItems that each blip owns, one array per blip with media.
const blipRuns: number[][] = []
mediaItems.forEach((item, i) => {
  if (item.position === 0) blipRuns.push([i])
  else blipRuns[blipRuns.length - 1].push(i)
})

const SWIPE_PX = 60
const CLOSE_PX = 110
// A downward drag fades the viewer toward the page over this distance.
const PULL_RANGE_PX = 320

// The curve global.css uses for the site's own transitions.
const EASE_OUT: [number, number, number, number] = [0.25, 1, 0.5, 1]
const INSTANT = { duration: 0 }

type SlideMove = { dir: number; crossesBlip: boolean; instant: boolean }

// Photos of one blip pan past like a strip. A different blip is a different
// card: the old one drops back and the new one comes forward.
const slideVariants = {
  enter: ({ dir, crossesBlip }: SlideMove) =>
    crossesBlip ? { x: dir * 48, scale: 0.94, opacity: 0 } : { x: dir * window.innerWidth, scale: 1, opacity: 1 },
  center: ({ crossesBlip, instant }: SlideMove) => ({
    x: 0,
    scale: 1,
    opacity: 1,
    transition: instant ? INSTANT : { duration: 0.55, ease: EASE_OUT, delay: crossesBlip ? 0.1 : 0 },
  }),
  exit: ({ dir, crossesBlip, instant }: SlideMove) => ({
    ...(crossesBlip ? { x: dir * -48, scale: 0.94, opacity: 0 } : { x: dir * -window.innerWidth, scale: 1, opacity: 1 }),
    // A slide on its way out must not catch the next swipe: its handlers still
    // hold the index it was rendered with, and a drag would cancel its exit.
    pointerEvents: 'none',
    transition: instant ? INSTANT : { duration: crossesBlip ? 0.22 : 0.55, ease: EASE_OUT },
  }),
}

function ViewerMedia({ item, className }: { item: MediaItem; className: string }) {
  if (!isVideo(item.file)) return <img src={item.src} alt="" draggable={false} className={className} />
  return (
    <video
      // autoPlay alone left this video paused when it mounted inside the viewer, while the timeline copy played
      ref={(el) => {
        if (!el) return
        el.muted = true
        el.play().catch(() => {})
      }}
      src={item.src}
      autoPlay
      loop
      muted
      playsInline
      draggable={false}
      className={className}
    />
  )
}

// Every media item on the page as a tick, grouped by blip. The ticks share the
// width while they fit; past that they keep a minimum width and the rail
// scrolls to keep the current one centred.
function PositionRail({ index, instant }: { index: number; instant: boolean }) {
  const rail = useRef<HTMLDivElement>(null)
  const hasScrolled = useRef(false)
  const currentBlip = mediaItems[index].blipIndex

  useEffect(() => {
    const el = rail.current
    const tick = el?.querySelector<HTMLElement>('[data-current]')
    if (!el || !tick) return
    const left = tick.offsetLeft - (el.clientWidth - tick.offsetWidth) / 2
    el.scrollTo({ left, behavior: instant || !hasScrolled.current ? 'instant' : 'smooth' })
    hasScrolled.current = true
  }, [index, instant])

  return (
    // py leaves room for the current tick, which is scaled to twice the height.
    <div ref={rail} aria-hidden className="relative flex gap-1.5 overflow-hidden py-1">
      {blipRuns.map((run) => (
        <span key={run[0]} className="flex gap-0.5" style={{ flex: `${run.length} 0 ${(run.length - 1) * 2}px` }}>
          {run.map((i) => {
            const tone =
              i === index ? 'scale-y-[2] bg-gold' : mediaItems[i].blipIndex === currentBlip ? 'bg-bone/80' : 'bg-bone/20'
            return (
              <span
                key={i}
                data-current={i === index || undefined}
                className={`h-0.5 min-w-[3px] flex-1 transition duration-300 motion-reduce:transition-none ${tone}`}
              />
            )
          })}
        </span>
      ))}
    </div>
  )
}

const twoDigits = (n: number) => String(n).padStart(2, '0')

// Mouse pointers get the whole side strip as the target. On touch the strip
// would swallow swipes that start near an edge, so only the chevron takes
// taps there, and at phone width the buttons stay for screen readers alone.
// The focus ring moves to the chevron: global.css draws its unlayered
// :focus-visible ring round the whole strip unless the utility is important.
const navZone =
  'group pointer-events-auto absolute bottom-[var(--band)] top-16 flex w-[max(3.5rem,12%)] max-w-36 cursor-pointer items-center outline-none! disabled:pointer-events-none pointer-coarse:pointer-events-none max-sm:pointer-coarse:sr-only'
const navChip =
  'pointer-events-auto flex h-12 w-12 items-center justify-center text-bone/75 outline-offset-[3px] outline-gold transition duration-300 ease-out motion-reduce:transition-none group-hover:bg-charcoal/60 group-hover:text-gold group-focus-visible:bg-charcoal/60 group-focus-visible:text-gold group-focus-visible:outline-2 group-disabled:opacity-0 pointer-coarse:bg-charcoal/55 pointer-coarse:text-bone'

function MediaViewer({ startIndex, onClose }: { startIndex: number; onClose: (blipIndex: number) => void }) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(startIndex)
  const reduced = prefersReducedMotion()
  const [move, setMove] = useState<SlideMove>({ dir: 1, crossesBlip: false, instant: reduced })
  const [hasNavigated, setHasNavigated] = useState(false)

  const item = mediaItems[index]
  const blip = blips[item.blipIndex]

  const pull = useMotionValue(0)
  const veilOpacity = useTransform(pull, [0, PULL_RANGE_PX], [1, 0.35])
  const chromeOpacity = useTransform(pull, [0, CLOSE_PX], [1, 0])
  const pullScale = useTransform(pull, [0, PULL_RANGE_PX], [1, 0.88])

  const go = (step: number) => {
    const next = index + step
    if (next < 0 || next >= mediaItems.length) return
    setMove({ dir: step, crossesBlip: mediaItems[next].blipIndex !== item.blipIndex, instant: reduced })
    setIndex(next)
    setHasNavigated(true)
    // At either end the button just pressed turns disabled. The browser then
    // drops focus to <body>, where Esc and the arrows no longer reach onKeyDown.
    if (next === 0 || next === mediaItems.length - 1) dialog.current?.focus({ preventScroll: true })
  }
  const close = () => onClose(item.blipIndex)

  useEffect(() => {
    dialog.current?.focus({ preventScroll: true })
  }, [])

  // The dialog is the whole viewport, so the page behind must not scroll under a wheel or keyboard.
  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    for (const neighbour of [mediaItems[index - 1], mediaItems[index + 1]]) {
      if (neighbour && !isVideo(neighbour.file)) new Image().src = neighbour.src
    }
  }, [index])

  // Focus trap: Tab cycles through the viewer's own controls.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') close()
    else if (e.key === 'ArrowLeft') go(-1)
    else if (e.key === 'ArrowRight') go(1)
    else if (e.key === 'Tab') {
      const focusable = dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  type DragInfo = { offset: { x: number; y: number }; velocity: { x: number; y: number } }
  const isVerticalDrag = ({ offset }: DragInfo) => Math.abs(offset.y) > Math.abs(offset.x)

  const onDrag = (_: unknown, info: DragInfo) => pull.set(isVerticalDrag(info) ? Math.max(0, info.offset.y) : 0)

  const onDragEnd = (_: unknown, info: DragInfo) => {
    const { offset, velocity } = info
    if (isVerticalDrag(info)) {
      if (offset.y > CLOSE_PX || velocity.y > 600) return close()
    } else {
      const travel = offset.x + velocity.x * 0.15
      if (travel < -SWIPE_PX) go(1)
      else if (travel > SWIPE_PX) go(-1)
    }
    animate(pull, 0, reduced ? INSTANT : { duration: 0.25, ease: EASE_OUT })
  }

  const timed = (transition: Transition) => (reduced ? INSTANT : transition)

  // The card's shared layout id rides on a blip's first item only; any other item just fades.
  const layoutId = item.position === 0 ? `blip-${blip.date}-${item.file}` : undefined
  // Only the slide the viewer opens on grows out of its card. A slide reached
  // by navigating keeps the id for the zoom back on close, but its card sits
  // somewhere behind the viewer, so the morph from it is cut to nothing.
  const layoutTransition = hasNavigated ? INSTANT : timed({ duration: 0.5, ease: EASE_OUT })

  // Portalled out of .page-enter: its transform would make this fixed overlay page-tall.
  return createPortal(
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={t('blips.expandedLabel')}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={timed({ duration: 0.25 })}
      className="fixed inset-0 z-[60] overflow-hidden outline-none [--band:9.5rem] sm:[--band:5.75rem]"
    >
      <p className="sr-only" aria-live="polite">
        {t('blips.position', { current: index + 1, total: mediaItems.length, date: blip.date })}
      </p>

      <motion.div aria-hidden style={{ opacity: veilOpacity }} className="absolute inset-0 bg-charcoal dark:bg-black">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={timed({ duration: 0.7, ease: 'easeOut' })}
            className="absolute inset-0"
          >
            {/* Drawn at a tenth of the viewport and scaled up: the blur covers a
                hundredth of the pixels, which keeps it cheap under a playing video. */}
            <ViewerMedia
              item={item}
              className="absolute left-1/2 top-1/2 h-[10%] w-[10%] -translate-x-1/2 -translate-y-1/2 scale-[12] object-cover blur-[8px] brightness-[0.4] saturate-[0.8]"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 opacity-[0.14] mix-blend-overlay" style={{ backgroundImage: DITHER_NOISE }} />
        <div className="absolute inset-x-0 bottom-0 h-[calc(var(--band)+7rem)] bg-gradient-to-t from-charcoal/90 via-charcoal/50 to-transparent dark:from-black/90 dark:via-black/50" />
      </motion.div>

      {/* The slide spans the whole viewport so a swipe can start on the caption
          band too; its padding is what keeps the picture clear of the band. */}
      <AnimatePresence initial={false} custom={move}>
        <motion.div
          key={index}
          layoutId={layoutId}
          custom={move}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ layout: layoutTransition }}
          drag
          dragDirectionLock
          dragSnapToOrigin
          dragElastic={0.5}
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          onDrag={onDrag}
          onDragEnd={onDragEnd}
          className="absolute inset-0 touch-none pb-[var(--band)] pointer-fine:cursor-grab pointer-fine:active:cursor-grabbing sm:px-20 sm:pt-6"
        >
          <motion.div style={{ scale: pullScale }} className="h-full sm:pb-3">
            <ViewerMedia
              item={item}
              // The filter follows the picture's own edge inside the contain box. A video would pay for it every frame.
              className={`h-full w-full select-none object-contain ${isVideo(item.file) ? '' : 'drop-shadow-[0_18px_40px_rgb(0_0_0/0.55)]'}`}
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <motion.div style={{ opacity: chromeOpacity }} className="pointer-events-none absolute inset-0 z-10 text-bone">
        <button
          type="button"
          onClick={close}
          aria-label={t('blips.close')}
          className="pointer-events-auto absolute right-3 top-3 flex h-11 min-w-11 items-center justify-center gap-2.5 bg-charcoal/55 px-3 backdrop-blur-sm transition-colors duration-300 hover:bg-charcoal hover:text-gold"
        >
          <span aria-hidden className="hidden font-mono text-[11px] tracking-[0.2em] text-bone/60 pointer-fine:sm:inline">
            ESC
          </span>
          <X className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label={t('blips.prev')}
          className={`${navZone} left-0 pl-3 sm:pl-4`}
        >
          <span className={`${navChip} group-hover:-translate-x-0.5`}>
            <ChevronLeft className="h-7 w-7" strokeWidth={1.5} aria-hidden />
          </span>
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === mediaItems.length - 1}
          aria-label={t('blips.next')}
          className={`${navZone} right-0 justify-end pr-3 sm:pr-4`}
        >
          <span className={`${navChip} group-hover:translate-x-0.5`}>
            <ChevronRight className="h-7 w-7" strokeWidth={1.5} aria-hidden />
          </span>
        </button>

        {/* Anchored to the bottom with the band as its minimum height, so the rail
            holds its place between blips. Only an unusually long caption grows
            upward, onto the picture's bottom edge, and the gradient is there for that case. */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={timed({ duration: 0.5, ease: EASE_OUT, delay: 0.12 })}
          className="absolute inset-x-0 bottom-0 min-h-[var(--band)] bg-[linear-gradient(to_bottom,transparent,rgb(20_20_20/0.62)_1.75rem)] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8"
        >
          <div className="relative mx-auto max-w-5xl">
            <PositionRail index={index} instant={reduced} />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={item.blipIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, transition: timed({ duration: 0.45, ease: EASE_OUT, delay: 0.14 }) }}
                exit={{ opacity: 0, transition: timed({ duration: 0.12 }) }}
                className="mt-3 sm:grid sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-baseline sm:gap-x-8"
              >
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.15em]">
                  <motion.span
                    aria-hidden
                    initial={{ rotate: -45, scale: 0.3 }}
                    animate={{ rotate: 45, scale: 1 }}
                    transition={timed({ duration: 0.5, ease: EASE_OUT, delay: 0.14 })}
                    className="h-2 w-2 bg-gold"
                  />
                  <time dateTime={blip.date} className="text-gold">
                    {blip.date}
                  </time>
                  {item.count > 1 && (
                    <span aria-hidden className="relative ml-auto flex tabular-nums text-bone/60 sm:ml-1.5">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={item.position}
                          initial={{ opacity: 0, y: move.dir * 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: move.dir * -8 }}
                          transition={timed({ duration: 0.3, ease: EASE_OUT })}
                        >
                          {twoDigits(item.position + 1)}
                        </motion.span>
                      </AnimatePresence>
                      <span className="whitespace-pre"> / {twoDigits(item.count)}</span>
                    </span>
                  )}
                </div>
                {blip.text && (
                  <p className="mt-2 text-[17px] leading-snug text-bone sm:col-start-2 sm:mt-0 sm:text-lg sm:leading-snug">
                    {blip.text}
                  </p>
                )}
                {blip.tags && blip.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 sm:col-start-3 sm:mt-0 sm:justify-end">
                    {blip.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-bone/25 px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-bone/75"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

// Groups arrive newest first because `blips` is sorted by date descending.
function groupByMonth(list: Blip[]) {
  const groups: { key: string; items: Blip[] }[] = []
  for (const blip of list) {
    const key = blip.date.slice(0, 7)
    const last = groups[groups.length - 1]
    if (last?.key === key) last.items.push(blip)
    else groups.push({ key, items: [blip] })
  }
  return groups
}

function monthIndex(key: string) {
  const [y, m] = key.split('-').map(Number)
  return y * 12 + m
}

// The spine sits in the middle of the 1rem marker column: below sm that column
// starts at 0; from sm it follows the 5rem date column and the 1.25rem gap.
// Change the grid columns or gap and these offsets must move with them.
const ROW_GRID = 'grid grid-cols-[1rem_1fr] gap-x-5 sm:grid-cols-[5rem_1rem_1fr]'
const SPINE_X = 'left-2 sm:left-[6.75rem]'

function BlipEntry({ blip, blipIndex, onExpand }: { blip: Blip; blipIndex: number; onExpand?: () => void }) {
  const coverFile = blip.media?.[0]
  const mediaSrc = coverFile ? getBlipMediaUrl(coverFile) : null
  const extraCount = (blip.media?.length ?? 0) - 1
  const hasMedia = !!mediaSrc
  const isClickable = hasMedia

  const cardContent = (
    <>
      {/* dither hover overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-300 group-hover:opacity-[0.12]"
        style={{ backgroundImage: DITHER_NOISE }}
      />
      <div className="p-4">
        {hasMedia && (
          <div className="relative mb-3 overflow-hidden border border-charcoal/10 dark:border-bone/10">
            {extraCount > 0 && (
              <span className="absolute right-2 top-2 z-10 bg-charcoal/85 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-bone">
                +{extraCount}
              </span>
            )}
            {isVideo(coverFile!) ? (
              <video
                src={mediaSrc!}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                data-parallax
                className="aspect-video w-full object-cover"
              />
            ) : (
              <img src={mediaSrc!} alt="" data-parallax className="aspect-video w-full object-cover" />
            )}
          </div>
        )}

        <time
          dateTime={blip.date}
          className="mb-2 block font-mono text-xs uppercase tracking-[0.15em] text-gold sm:hidden"
        >
          {blip.date}
        </time>

        {blip.text && (
          <p className="text-base leading-relaxed text-charcoal/85 dark:text-bone/85">
            {blip.text}
          </p>
        )}

        {blip.tags && blip.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {blip.tags.map((t) => (
              <span
                key={t}
                className="bg-charcoal px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-bone dark:bg-bone dark:text-charcoal"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  )

  const cardClasses =
    'group relative bg-bone shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:bg-charcoal/80'

  return (
    <li data-entry data-blip-id={blipIndex} className={`${ROW_GRID} pb-8`}>
      <time
        dateTime={blip.date}
        data-date
        className="hidden pt-4 text-right font-mono text-xs tracking-[0.15em] text-gold sm:block"
      >
        {blip.date.slice(5)}
      </time>
      <span
        aria-hidden
        className={`relative z-10 mt-[1.15rem] h-2.5 w-2.5 rotate-45 justify-self-center border border-gold ${
          hasMedia ? 'bg-gold' : 'bg-bone dark:bg-charcoal'
        }`}
      />
      {/* GSAP animates this wrapper, never the motion.div: framer-motion owns
          that element's transform for the shared-layout expand. */}
      <div data-card className="relative max-w-xl">
        {isClickable ? (
          <motion.div
            layoutId={`blip-${blip.date}-${coverFile}`}
            className={`${cardClasses} cursor-pointer`}
            onClick={onExpand}
            tabIndex={0}
            role="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onExpand?.()
              }
            }}
          >
            {cardContent}
          </motion.div>
        ) : (
          <div className={cardClasses}>{cardContent}</div>
        )}
      </div>
    </li>
  )
}

const groups = groupByMonth(blips)

export default function BlipsPage() {
  const { t, i18n } = useTranslation()
  const [viewerStart, setViewerStart] = useState<number | null>(null)
  const timeline = useRef<HTMLOListElement>(null)
  useTimelineMotion(timeline)

  const closeViewer = (endedOn: number) => {
    const opened = viewerStart === null ? endedOn : mediaItems[viewerStart].blipIndex
    const entry = timeline.current?.querySelector<HTMLElement>(`[data-blip-id="${endedOn}"]`)
    // Scroll before the viewer unmounts so its exit zoom lands on the card where it now is.
    if (entry && endedOn !== opened) entry.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })
    setViewerStart(null)
    entry?.querySelector<HTMLElement>('[role="button"]')?.focus({ preventScroll: true })
  }

  const monthFormat = new Intl.DateTimeFormat(i18n.language, { month: 'long', year: 'numeric', timeZone: 'UTC' })

  return (
    <>
      <Meta title={t('blips.title')} description="Short-form updates: notes, screenshots, and clips as they happen." />
      <DitherBg />

      <section className="relative z-10 mx-auto max-w-5xl px-6 pb-24 pt-36">
        <div className="relative">
          <SectionNumber n="05" label={t('blips.sectionLabel')} />
          <div className="relative mt-3 w-fit">
            <div className="absolute -left-10 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 lg:flex">
              <JPLabel>断片</JPLabel>
              <span aria-hidden className="h-4 w-px bg-gold/50" />
            </div>
            <h1 className="font-display text-5xl font-black text-charcoal dark:text-bone">
              <DecryptedText text={t('blips.title')} speed={50} delay={100} />
            </h1>
          </div>
        </div>
        <Rule className="mt-4" />

        {blips.length === 0 && (
          <p className="mt-16 font-mono text-xs font-medium uppercase tracking-[0.25em] text-charcoal/65 dark:text-bone/65">
            {t('blips.empty')}
          </p>
        )}

        <ol ref={timeline} className="mt-16">
          {groups.map((group, gi) => {
            const prev = groups[gi - 1]
            const skipsMonths = prev && monthIndex(prev.key) - monthIndex(group.key) > 1
            return (
              <li key={group.key}>
                {skipsMonths && (
                  <div
                    aria-hidden
                    className={`relative h-24 ${SPINE_X} w-0 -translate-x-1/2 border-l-2 border-dashed border-gold/60`}
                  />
                )}
                <div className="relative">
                  <span aria-hidden className={`absolute inset-y-0 ${SPINE_X} w-px -translate-x-1/2 bg-gold/30`} />
                  <span
                    aria-hidden
                    data-spine-fill
                    className={`absolute inset-y-0 ${SPINE_X} w-px -translate-x-1/2 origin-top bg-gold`}
                    style={{ transform: 'scaleY(0)' }}
                  />
                  <div className={`${ROW_GRID} items-center pb-6 ${gi === 0 ? '' : 'pt-4'}`}>
                    <span className="hidden sm:block" />
                    <span aria-hidden className="relative z-10 h-3.5 w-3.5 justify-self-center bg-gold" />
                    <h2 className="font-mono text-sm font-bold uppercase tracking-[0.25em] text-charcoal dark:text-bone">
                      {monthFormat.format(new Date(`${group.key}-01T00:00:00Z`))}
                    </h2>
                  </div>
                  <ol>
                    {group.items.map((blip, i) => {
                      const blipIndex = blips.indexOf(blip)
                      const first = firstItemOfBlip(blipIndex)
                      return (
                        <BlipEntry
                          key={`${blip.date}-${i}`}
                          blip={blip}
                          blipIndex={blipIndex}
                          onExpand={first >= 0 ? () => setViewerStart(first) : undefined}
                        />
                      )
                    })}
                  </ol>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <AnimatePresence>
        {viewerStart !== null && <MediaViewer startIndex={viewerStart} onClose={closeViewer} />}
      </AnimatePresence>
    </>
  )
}
