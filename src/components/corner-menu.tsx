import { AnimatePresence, motion } from 'framer-motion'
import { Accessibility, PawPrint, Share2, Sparkles, X, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { arcPositions } from '../lib/corner-menu'
import { prefersReducedMotion } from '../lib/motion'
import { a11ySide } from '../lib/pet/corners'
import { usePersona } from '../lib/pet/persona'
import { openPetPanel } from '../lib/pet/panel-store'
import { topReactions, totalReactions } from '../lib/reactions'
import { useReactionsSlug } from '../lib/reactions-slot'
import { useHydrated } from '../lib/use-hydrated'
import { AccessibilityControls, useApplyStoredPrefs } from './accessibility-panel'
import { Emoji, ReactionsGrid, useReactions } from './reactions-grid'
import { slab } from './surfaces'

const RADIUS = 92
const DISC = 140
const COPIED_MS = 1500
const SPRING = { type: 'spring', stiffness: 520, damping: 30 } as const
const PANEL_SPRING = { type: 'spring', stiffness: 420, damping: 32 } as const

type Open = 'none' | 'wheel' | 'reactions' | 'a11y'
type Item = { id: string; label: string; icon: ReactNode; onSelect: () => void }

const lucide = (Icon: LucideIcon) => <Icon className="h-5 w-5 text-charcoal dark:text-bone" />

export function CornerMenu() {
  const { t } = useTranslation()
  const hydrated = useHydrated()
  const reduce = prefersReducedMotion()
  const left = a11ySide(usePersona()) === 'left'
  const slug = useReactionsSlug()
  const reactions = useReactions(slug)
  const [open, setOpen] = useState<Open>('none')
  const [hovered, setHovered] = useState<string | null>(null)
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const panelId = useId()

  useApplyStoredPrefs()
  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  // Leaving the post takes its reactions panel with it.
  const hasReactions = slug !== null && reactions.counts !== null
  useEffect(() => {
    if (!hasReactions) setOpen((o) => (o === 'reactions' ? 'none' : o))
  }, [hasReactions])

  useEffect(() => {
    if (open === 'none') return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen('none')
      trigger.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen('none')
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  useEffect(() => {
    if (open !== 'wheel') return
    setActive(0)
    itemRefs.current[0]?.focus()
  }, [open])

  if (!hydrated) return null

  // A panel item hands focus to the trigger: the wheel unmounts, and Tab from the trigger enters the panel.
  const openPanel = (panel: 'reactions' | 'a11y') => {
    setOpen(panel)
    trigger.current?.focus()
  }

  const share = () => {
    const data = { title: document.title, url: location.href }
    if (navigator.share) {
      setOpen('none')
      trigger.current?.focus()
      // A cancelled share rejects; there is nothing to report.
      navigator.share(data).catch(() => {})
      return
    }
    navigator.clipboard.writeText(data.url).then(() => {
      setCopied(true)
      clearTimeout(copiedTimer.current)
      copiedTimer.current = setTimeout(() => {
        setCopied(false)
        setOpen('none')
      }, COPIED_MS)
    }, () => {})
  }

  const counts = reactions.counts
  const total = counts ? totalReactions(counts) : 0
  const topEmoji = (counts && topReactions(counts, 1)[0]?.emoji) || 'heart'

  const items: Item[] = [
    ...(hasReactions
      ? [{
          id: 'reactions',
          label: t('menu.reactions'),
          icon: (
            <>
              <Emoji name={topEmoji} play={0} size={26} />
              {total > 0 && (
                <span aria-hidden className="absolute -right-1 -top-1 min-w-4 rounded-full bg-gold px-1 text-center text-[10px] font-semibold leading-4 tabular-nums text-charcoal">
                  {total}
                </span>
              )}
            </>
          ),
          onSelect: () => openPanel('reactions'),
        }]
      : []),
    { id: 'a11y', label: t('a11y.settings'), icon: lucide(Accessibility), onSelect: () => openPanel('a11y') },
    {
      id: 'friends',
      label: t('menu.friends'),
      icon: lucide(PawPrint),
      onSelect: () => {
        setOpen('none')
        openPetPanel()
      },
    },
    { id: 'share', label: t('menu.share'), icon: lucide(Share2), onSelect: share },
  ]
  const positions = arcPositions(items.length, RADIUS, left ? 'left' : 'right')
  const wheelOpen = open === 'wheel'
  const chip = copied ? t('menu.copied') : hovered
  const isOpen = open !== 'none'

  const focusItem = (i: number) => {
    const next = (i + items.length) % items.length
    setActive(next)
    itemRefs.current[next]?.focus()
  }
  const onWheelKey = (e: KeyboardEvent) => {
    const step = ({ ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 } as Record<string, number>)[e.key]
    if (step === undefined && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    focusItem(e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : active + step!)
  }

  const instant = { duration: 0 }
  const side = left ? 'left' : 'right'
  const panelClass = `fixed bottom-[calc(5.5rem+var(--corner-lift,0px))] ${left ? 'left-4' : 'right-4'} z-50 max-h-[min(32rem,70vh)] max-w-[calc(100vw-2rem)] overflow-y-auto`
  const panelMotion = {
    style: { transformOrigin: `bottom ${side}` },
    initial: reduce ? false : { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1, transition: reduce ? instant : PANEL_SPRING },
    exit: { opacity: 0, scale: 0.95, transition: reduce ? instant : { duration: 0.12, ease: 'easeOut' as const } },
  }

  return (
    <div
      ref={root}
      onBlur={(e) => {
        // A null relatedTarget is a click on non-focusable ground (Safari never focuses buttons on click);
        // the document pointerdown handler covers that case.
        const next = e.relatedTarget as Node | null
        if (wheelOpen && next && !e.currentTarget.contains(next)) setOpen('none')
      }}
    >
      <div className={`fixed bottom-[calc(1.5rem+var(--corner-lift,0px))] ${left ? 'left-6' : 'right-6'} z-50 h-12 w-12`}>
        <button
          ref={trigger}
          type="button"
          data-corner-menu
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={wheelOpen ? panelId : undefined}
          aria-label={isOpen ? t('menu.close') : t('menu.open')}
          onClick={() => setOpen(isOpen ? 'none' : 'wheel')}
          className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-charcoal/20 bg-bone shadow-lg dark:border-bone/20 dark:bg-charcoal"
        >
          <motion.span
            key={String(isOpen)}
            initial={reduce ? false : { opacity: 0, rotate: isOpen ? -90 : 90 }}
            animate={{ opacity: 1, rotate: 0, transition: reduce ? instant : { duration: 0.18 } }}
            className="flex"
          >
            {lucide(isOpen ? X : Sparkles)}
          </motion.span>
        </button>
        <AnimatePresence>
          {wheelOpen && (
            <>
              <motion.div
                aria-hidden
                className={`pointer-events-none absolute bottom-6 ${left ? 'left-6 rounded-tr-full' : 'right-6 rounded-tl-full'} bg-bone/85 backdrop-blur-sm dark:bg-charcoal/85`}
                style={{ width: DISC, height: DISC, transformOrigin: `bottom ${side}` }}
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1, transition: reduce ? instant : SPRING }}
                exit={{ scale: 0, transition: reduce ? instant : { duration: 0.14 } }}
              />
              <div id={panelId} role="menu" aria-label={t('menu.open')} onKeyDown={onWheelKey}>
                {items.map((item, i) => (
                  <motion.button
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[i] = el
                    }}
                    type="button"
                    role="menuitem"
                    aria-label={item.label}
                    tabIndex={i === active ? 0 : -1}
                    onClick={item.onSelect}
                    onPointerEnter={() => setHovered(item.label)}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={() => {
                      setActive(i)
                      setHovered(item.label)
                    }}
                    onBlur={() => setHovered(null)}
                    initial={reduce ? false : { x: 0, y: 0, scale: 0.4, opacity: 0 }}
                    animate={{ ...positions[i], scale: 1, opacity: 1, transition: reduce ? instant : { ...SPRING, delay: i * 0.035 } }}
                    exit={{ x: 0, y: 0, scale: 0.4, opacity: 0, transition: reduce ? instant : { duration: 0.12, delay: (items.length - 1 - i) * 0.02 } }}
                    whileHover={reduce ? undefined : { scale: 1.12 }}
                    whileFocus={reduce ? undefined : { scale: 1.12 }}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                    className="absolute left-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/20 bg-bone shadow-lg ring-2 ring-transparent hover:ring-gold focus-visible:outline-none focus-visible:ring-gold dark:border-bone/20 dark:bg-charcoal"
                  >
                    <span className="relative flex">{item.icon}</span>
                  </motion.button>
                ))}
              </div>
            </>
          )}
        </AnimatePresence>
        {/* Sits past the outermost item so the level one never covers it. */}
        <AnimatePresence mode="wait">
          {(wheelOpen || copied) && chip && (
            <motion.span
              key={chip}
              aria-hidden
              className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md px-2 py-1 font-mono text-xs uppercase tracking-wider ${slab} ${left ? 'left-[calc(24px+114px+8px)]' : 'right-[calc(24px+114px+8px)]'}`}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: reduce ? instant : { duration: 0.12 } }}
              exit={{ opacity: 0, transition: reduce ? instant : { duration: 0.08 } }}
            >
              {chip}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {open === 'reactions' && counts && (
          <motion.div
            key="reactions"
            role="group"
            aria-label={t('reactions.group')}
            className={`${panelClass} w-[min(19rem,calc(100vw-2rem))] p-3 ${slab}`}
            {...panelMotion}
          >
            <ReactionsGrid {...reactions} counts={counts} />
          </motion.div>
        )}
        {open === 'a11y' && (
          <motion.div
            key="a11y"
            role="group"
            aria-label={t('a11y.title')}
            className={`${panelClass} w-72 rounded-lg border border-charcoal/20 bg-bone p-4 shadow-xl dark:border-bone/20 dark:bg-charcoal`}
            {...panelMotion}
          >
            <AccessibilityControls />
          </motion.div>
        )}
      </AnimatePresence>

      <p role="status" aria-live="polite" className="sr-only">
        {copied ? t('menu.copied') : reactions.failed ? t('reactions.failed') : ''}
      </p>
    </div>
  )
}
