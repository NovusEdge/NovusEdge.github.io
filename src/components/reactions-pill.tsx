import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Trans, useTranslation } from 'react-i18next'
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
  if (!animations.has(name)) animations.set(name, fetch(src(name, 'json')).then((r) => r.json()))
  return animations.get(name)!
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

export function ReactionsPill({ slug, lift }: { slug: string; lift: number }) {
  const { t } = useTranslation()
  const hydrated = useHydrated()
  const [counts, setCounts] = useState<Counts | null>(null)
  const [own, setOwn] = useState<Set<EmojiName>>(new Set())
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const [shown, setShown] = useState(false)
  // A per-emoji play counter: bumping it replays that emoji once.
  const [plays, setPlays] = useState<Partial<Record<EmojiName, number>>>({})
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const queue = useRef<ReturnType<typeof createWriteQueue> | null>(null)
  const ready = hydrated && counts !== null

  useEffect(() => {
    let live = true
    setCounts(null)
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

  // Fade in one frame after the pill first renders; motion-reduce drops the transition.
  useEffect(() => {
    if (!ready) return
    // Two frames: one to paint opacity-0, one to start the transition.
    let second = 0
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setShown(true))
    })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [ready])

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
    if (add) play(emoji)
    queue.current?.(emoji, add)
  }

  const total = totalReactions(counts)
  const top = topReactions(counts, 3)

  return (
    // Zero-height sticky wrapper in the page flow: floats while the article is on screen,
    // rests at its end, and keeps tab order article, pill, footer.
    <div
      className={`pointer-events-none sticky z-30 h-0 bottom-[calc(5.25rem+var(--reactions-lift))] sm:bottom-[calc(1.5rem+var(--reactions-lift))] transition-opacity duration-300 motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}
      style={{ '--reactions-lift': `${lift}px` } as CSSProperties}
    >
      <div className="pointer-events-auto absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={t('reactions.pill', { count: total })}
          onClick={() => setOpen((o) => !o)}
          className={`flex min-h-11 items-center gap-2 px-3 text-sm tabular-nums ${slab}`}
        >
          {total === 0 ? (
            <Emoji name="heart" play={0} size={22} />
          ) : (
            top.map((r, i) => (
              // Below sm only the top emoji shows, so the pill fits between the corner buttons at 320px.
              <span key={r.emoji} className={`items-center gap-1 ${i === 0 ? 'flex' : 'hidden sm:flex'}`}>
                <Emoji name={r.emoji} play={plays[r.emoji] ?? 0} size={22} />
                <span className="hidden sm:inline">{r.n}</span>
              </span>
            ))
          )}
          {total > 0 && <span className="border-l border-current/20 pl-2">{total}</span>}
        </button>
        {/* After the button in the DOM so Tab from the pill enters the grid; order-first draws it above. */}
        {open && (
          <div
            ref={panel}
            id={panelId}
            role="group"
            aria-label={t('reactions.group')}
            className={`order-first max-h-[min(26rem,60vh)] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto p-3 ${slab}`}
          >
            <div className="grid grid-cols-5 gap-1">
              {EMOJI.map((emoji) => {
                const mine = own.has(emoji)
                return (
                  <button
                    key={emoji}
                    type="button"
                    aria-pressed={mine}
                    aria-label={t('reactions.item', { name: t(`reactions.name.${emoji}`), count: counts[emoji] ?? 0 })}
                    onClick={() => toggle(emoji)}
                    onPointerEnter={() => play(emoji)}
                    onFocus={() => play(emoji)}
                    className={`relative flex min-h-11 min-w-11 flex-col items-center justify-center rounded-md py-1 text-xs tabular-nums ${mine ? 'ring-2 ring-gold' : ''} hover:bg-charcoal/5 dark:hover:bg-bone/10`}
                  >
                    <Emoji name={emoji} play={plays[emoji] ?? 0} size={28} />
                    <span>{counts[emoji] ?? 0}</span>
                    {mine && <span aria-hidden className="absolute bottom-0.5 size-1 rounded-full bg-charcoal dark:bg-bone" />}
                  </button>
                )
              })}
            </div>
            {failed && <p className="mt-2 text-xs">{t('reactions.failed')}</p>}
            <p className="mt-3 text-[0.7rem] leading-snug opacity-70">
              <Trans
                i18nKey="reactions.credit"
                components={[
                  <a href="https://googlefonts.github.io/noto-emoji-animation/" className="underline" />,
                  <a href="https://creativecommons.org/licenses/by/4.0/legalcode" className="underline" />,
                ]}
              />{' '}
              {t('reactions.privacy')}
            </p>
          </div>
        )}
        <p role="status" aria-live="polite" className="sr-only">
          {failed ? t('reactions.failed') : ''}
        </p>
      </div>
    </div>
  )
}
