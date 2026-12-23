import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { prefersReducedMotion } from '../lib/motion'
import {
  EMOJI,
  createWriteQueue,
  loadCounts,
  ownReactions,
  pillReactions,
  saveOwnReactions,
  sendReaction,
  type Counts,
  type EmojiName,
} from '../lib/reactions'

// The pill sheds chips as the screen narrows so it never reaches the desk in the opposite corner:
// one chip fits at 320px, and two with counts need 390px.
const CHIP_DISPLAY = ['flex', 'hidden min-[390px]:flex', 'hidden sm:flex']
const PILL_SIZE = CHIP_DISPLAY.length

const src = (name: EmojiName, ext: 'png' | 'json') => `/assets/reactions/${name}.${ext}`

// Lottie code and each animation load on the first play, never for a reader who doesn't touch the grid.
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
  // The counter outlives this element, which mounts again each time the pill or the grid reopens;
  // only a bump after the mount is a request to play.
  const playAtMount = useRef(play)

  useEffect(() => {
    if (play === playAtMount.current || prefersReducedMotion() || !box.current) return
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
  // A chip is the corner pill's form: emoji and count side by side, and no count until there is one.
  chip: boolean
  mine: boolean
  count: number
  label: string
  play: number
  pop: number
  reduce: boolean
  onToggle: () => void
  onPlay: () => void
}

function GridCell({ emoji, index, chip, mine, count, label, play, pop, reduce, onToggle, onPlay }: CellProps) {
  const pulse = useAnimationControls()
  const popAtMount = useRef(pop)
  useEffect(() => {
    if (pop !== popAtMount.current && !reduce) pulse.start({ scale: [1, 1.18, 1], transition: { duration: 0.26 } })
  }, [pop, reduce, pulse])

  const display = chip ? CHIP_DISPLAY[index] : 'flex'
  const layout = chip ? 'h-11 gap-1 px-2' : 'min-h-11 flex-col py-1'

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
      className={`relative ${display} ${layout} min-w-11 cursor-pointer items-center justify-center rounded-md text-xs tabular-nums ring-2 transition-shadow duration-150 ${mine ? 'ring-gold' : 'ring-transparent'} hover:bg-charcoal/5 dark:hover:bg-bone/10`}
    >
      <motion.span animate={pulse} className="inline-flex">
        <Emoji name={emoji} play={play} size={chip ? 24 : 28} />
      </motion.span>
      {(!chip || count > 0) && <RollingNumber value={count} reduce={reduce} />}
      <span
        aria-hidden
        className={`absolute right-1 top-1 size-1 rounded-full bg-charcoal transition-opacity duration-150 dark:bg-bone ${mine ? 'opacity-100' : 'opacity-0'}`}
      />
    </motion.button>
  )
}

// Counts load only while a slug is given, so pages without reactions never ask the Worker.
export function useReactions(slug: string | null) {
  const [counts, setCounts] = useState<Counts | null>(null)
  const [own, setOwn] = useState<Set<EmojiName>>(new Set())
  const [failed, setFailed] = useState(false)
  // The corner pill's emoji, chosen when the counts load and kept for the page view: ranking them
  // again after each tap would move a button out from under the reader's finger.
  const [quick, setQuick] = useState<EmojiName[]>([])
  // A per-emoji play counter: bumping it replays that emoji once.
  const [plays, setPlays] = useState<Partial<Record<EmojiName, number>>>({})
  // Bumped only when a reaction is added, so removing one gives no pop.
  const [pops, setPops] = useState<Partial<Record<EmojiName, number>>>({})
  const queue = useRef<ReturnType<typeof createWriteQueue> | null>(null)

  useEffect(() => {
    setCounts(null)
    setFailed(false)
    queue.current = null
    if (!slug) return
    let live = true
    setOwn(ownReactions(slug))
    loadCounts(slug).then((c) => {
      if (!live) return
      setCounts(c)
      if (c) setQuick(pillReactions(c, PILL_SIZE))
    })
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

  const play = (emoji: EmojiName) => setPlays((p) => ({ ...p, [emoji]: (p[emoji] ?? 0) + 1 }))
  const toggle = (emoji: EmojiName) => {
    if (!slug || !counts) return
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

  return { counts, own, quick, plays, pops, failed, play, toggle }
}

type GridProps = Omit<ReturnType<typeof useReactions>, 'counts'> & { counts: Counts }

// One toggle button per emoji in `list`: the grid passes all 13, the corner pill its few as chips.
export function ReactionButtons({ list, chip = false, counts, own, plays, pops, play, toggle }: GridProps & { list: readonly EmojiName[]; chip?: boolean }) {
  const { t } = useTranslation()
  const reduce = prefersReducedMotion()
  return list.map((emoji, index) => (
    <GridCell
      key={emoji}
      emoji={emoji}
      index={index}
      chip={chip}
      mine={own.has(emoji)}
      count={counts[emoji] ?? 0}
      label={t('reactions.item', { name: t(`reactions.name.${emoji}`), count: counts[emoji] ?? 0 })}
      play={plays[emoji] ?? 0}
      pop={pops[emoji] ?? 0}
      reduce={reduce}
      onToggle={() => toggle(emoji)}
      onPlay={() => play(emoji)}
    />
  ))
}

export function ReactionsGrid(props: GridProps) {
  const { t } = useTranslation()
  return (
    <>
      <div className="grid grid-cols-5 gap-1">
        <ReactionButtons {...props} list={EMOJI} />
      </div>
      {props.failed && <p className="mt-2 text-xs">{t('reactions.failed')}</p>}
    </>
  )
}
