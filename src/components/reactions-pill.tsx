import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { prefersReducedMotion } from '../lib/motion'
import { useHydrated } from '../lib/use-hydrated'
import {
  EMOJI,
  createWriteQueue,
  loadCounts,
  ownReactions,
  saveOwnReactions,
  sendReaction,
  topReactions,
  totalReactions,
  type Counts,
  type EmojiName,
} from '../lib/reactions'
import { slab } from './surfaces'

const src = (name: EmojiName, ext: 'png' | 'json') => `/assets/reactions/${name}.${ext}`

// Lottie code and each animation load on the first play, never for a reader who doesn't touch the pill.
const animations = new Map<EmojiName, Promise<unknown>>()
const animationData = (name: EmojiName) => {
  if (!animations.has(name)) {
    const request = fetch(src(name, 'json')).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${src(name, 'json')}`)
      return r.json()
    })
    // A failed load must not stay cached, or every later play would reuse the rejection.
    request.catch(() => animations.delete(name))
    animations.set(name, request)
  }
  return animations.get(name)!
}

// Old value slides up and out, new one rises in; the clip box and tabular digits keep the layout still.
function RollingNumber({ value, reduce }: { value: number; reduce: boolean }) {
  if (reduce) return <span aria-hidden>{value}</span>
  return (
    <span aria-hidden className="relative inline-block overflow-hidden align-bottom tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          className="inline-block"
          initial={{ y: '60%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-60%', opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Emoji({ name, play, size }: { name: EmojiName; play: number; size: number }) {
  const box = useRef<HTMLSpanElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!play || prefersReducedMotion() || !box.current) return
    let live = true
    let anim: { destroy(): void; addEventListener(e: string, f: () => void): void } | undefined
    Promise.all([import('lottie-web/build/player/lottie_light'), animationData(name)]).then(([{ default: lottie }, data]) => {
      if (!live || !box.current) return
      setPlaying(true)
      anim = lottie.loadAnimation({ container: box.current, renderer: 'svg', loop: false, autoplay: true, animationData: data })
      anim.addEventListener('complete', () => {
        anim?.destroy()
        anim = undefined
        if (live) setPlaying(false)
      })
    }).catch(() => {
      // Offline or blocked: the emoji stays on its PNG.
    })
    return () => {
      live = false
      anim?.destroy()
    }
  }, [play, name])

  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <img src={src(name, 'png')} alt="" width={size} height={size} className={playing ? 'invisible' : ''} draggable={false} />
      <span ref={box} aria-hidden className="absolute inset-0" />
    </span>
  )
}

type CellProps = {
  emoji: EmojiName
  index: number
  mine: boolean
  count: number
  label: string
  play: number
  pop: number
  reduce: boolean
  onToggle: () => void
  onPlay: () => void
}

function GridCell({ emoji, index, mine, count, label, play, pop, reduce, onToggle, onPlay }: CellProps) {
  const pulse = useAnimationControls()
  useEffect(() => {
    if (pop && !reduce) pulse.start({ scale: [1, 1.18, 1], transition: { duration: 0.26 } })
  }, [pop, reduce, pulse])

  return (
    <motion.button
      type="button"
      aria-pressed={mine}
      aria-label={label}
      onClick={onToggle}
      onPointerEnter={onPlay}
      onFocus={onPlay}
      initial={reduce ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.14, delay: reduce ? 0 : index * 0.015 } }}
      whileTap={reduce ? undefined : { scale: 0.9 }}
      className={`relative flex min-h-11 min-w-11 flex-col items-center justify-center rounded-md py-1 text-xs tabular-nums ring-2 transition-shadow duration-150 ${mine ? 'ring-gold' : 'ring-transparent'} hover:bg-charcoal/5 dark:hover:bg-bone/10`}
    >
      <motion.span animate={pulse} className="inline-flex">
        <Emoji name={emoji} play={play} size={28} />
      </motion.span>
      <RollingNumber value={count} reduce={reduce} />
      <span
        aria-hidden
        className={`absolute right-1 top-1 size-1 rounded-full bg-charcoal transition-opacity duration-150 dark:bg-bone ${mine ? 'opacity-100' : 'opacity-0'}`}
      />
    </motion.button>
  )
}

export function ReactionsPill({ slug, lift }: { slug: string; lift: number }) {
  const { t } = useTranslation()
  const hydrated = useHydrated()
  const [counts, setCounts] = useState<Counts | null>(null)
  const [own, setOwn] = useState<Set<EmojiName>>(new Set())
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  // A per-emoji play counter: bumping it replays that emoji once.
  const [plays, setPlays] = useState<Partial<Record<EmojiName, number>>>({})
  // Bumped only when a reaction is added, so removing one gives no pop.
  const [pops, setPops] = useState<Partial<Record<EmojiName, number>>>({})
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const queue = useRef<ReturnType<typeof createWriteQueue> | null>(null)
  const ready = hydrated && counts !== null

  useEffect(() => {
    let live = true
    setCounts(null)
    setOpen(false)
    setOwn(ownReactions(slug))
    loadCounts(slug).then((c) => live && setCounts(c))
    queue.current = createWriteQueue((emoji, add) => sendReaction(slug, emoji, add), {
      settled: (c) => live && setCounts(c),
      failed: (emoji, add) => {
        if (!live) return
        setFailed(true)
        setCounts((c) => c && { ...c, [emoji]: Math.max(0, (c[emoji] ?? 0) + (add ? -1 : 1)) })
        setOwn((o) => {
          const next = new Set(o)
          if (add) next.delete(emoji)
          else next.add(emoji)
          saveOwnReactions(slug, next)
          return next
        })
      },
    })
    return () => {
      live = false
    }
  }, [slug])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (panel.current?.contains(target) || button.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (!ready || !counts) return null

  const reduce = prefersReducedMotion()

  const play = (emoji: EmojiName) => setPlays((p) => ({ ...p, [emoji]: (p[emoji] ?? 0) + 1 }))
  const toggle = (emoji: EmojiName) => {
    const add = !own.has(emoji)
    const next = new Set(own)
    if (add) next.add(emoji)
    else next.delete(emoji)
    setOwn(next)
    saveOwnReactions(slug, next)
    setCounts({ ...counts, [emoji]: Math.max(0, (counts[emoji] ?? 0) + (add ? 1 : -1)) })
    setFailed(false)
    if (add) {
      play(emoji)
      setPops((p) => ({ ...p, [emoji]: (p[emoji] ?? 0) + 1 }))
    }
    queue.current?.(emoji, add)
  }

  const total = totalReactions(counts)
  const top = topReactions(counts, 3)
  // Top-three entries fade and scale in and out; layout="position" keeps them from stretching while the pill resizes.
  const fade = reduce
    ? {}
    : {
        layout: 'position' as const,
        initial: { opacity: 0, scale: 0.8 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.8 },
        transition: { duration: 0.18 },
      }

  return (
    // Zero-height sticky wrapper in the page flow: floats while the article is on screen,
    // rests at its end, and keeps tab order article, pill, footer.
    <motion.div
      className="pointer-events-none sticky z-30 h-0 bottom-[calc(5.25rem+var(--reactions-lift))] sm:bottom-[calc(1.5rem+var(--reactions-lift))]"
      style={{ '--reactions-lift': `${lift}px` } as CSSProperties}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className="pointer-events-auto absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
        <motion.button
          layout={!reduce}
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t('reactions.pill', { count: total })}
          onClick={() => setOpen((o) => !o)}
          className={`flex min-h-11 items-center gap-2 px-3 text-sm tabular-nums ${slab}`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {total === 0 ? (
              <motion.span key="heart" {...fade} className="flex">
                <Emoji name="heart" play={0} size={22} />
              </motion.span>
            ) : (
              top.map((r, i) => (
                // Below sm only the top emoji shows, so the pill fits between the corner buttons at 320px.
                <motion.span key={r.emoji} {...fade} className={`items-center gap-1 ${i === 0 ? 'flex' : 'hidden sm:flex'}`}>
                  <Emoji name={r.emoji} play={plays[r.emoji] ?? 0} size={22} />
                  <span className="hidden sm:inline">
                    <RollingNumber value={r.n} reduce={reduce} />
                  </span>
                </motion.span>
              ))
            )}
          </AnimatePresence>
          {total > 0 && (
            <span className="border-l border-current/20 pl-2">
              <RollingNumber value={total} reduce={reduce} />
            </span>
          )}
        </motion.button>
        {/* After the button in the DOM so Tab from the pill enters the grid; order-first draws it above. */}
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panel}
              id={panelId}
              role="group"
              aria-label={t('reactions.group')}
              className={`order-first max-h-[min(26rem,60vh)] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto p-3 ${slab}`}
              style={{ transformOrigin: 'bottom center' }}
              initial={reduce ? false : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 } }}
              exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.12, ease: 'easeOut' } }}
            >
              <div className="grid grid-cols-5 gap-1">
                {EMOJI.map((emoji, index) => (
                  <GridCell
                    key={emoji}
                    emoji={emoji}
                    index={index}
                    mine={own.has(emoji)}
                    count={counts[emoji] ?? 0}
                    label={t('reactions.item', { name: t(`reactions.name.${emoji}`), count: counts[emoji] ?? 0 })}
                    play={plays[emoji] ?? 0}
                    pop={pops[emoji] ?? 0}
                    reduce={reduce}
                    onToggle={() => toggle(emoji)}
                    onPlay={() => play(emoji)}
                  />
                ))}
              </div>
              {failed && <p className="mt-2 text-xs">{t('reactions.failed')}</p>}
            </motion.div>
          )}
        </AnimatePresence>
        <p role="status" aria-live="polite" className="sr-only">
          {failed ? t('reactions.failed') : ''}
        </p>
      </div>
    </motion.div>
  )
}
