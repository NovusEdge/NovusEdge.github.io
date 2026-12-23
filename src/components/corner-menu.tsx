import { AnimatePresence, motion } from 'framer-motion'
import { Accessibility, Bell, PawPrint, Plus, Share2, Sparkles, X, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { shareUrl } from '../lib/corner-menu'
import { prefersReducedMotion } from '../lib/motion'
import { a11ySide } from '../lib/pet/corners'
import { usePersona } from '../lib/pet/persona'
import { openPetPanel } from '../lib/pet/panel-store'
import { useReactionsSlug } from '../lib/reactions-slot'
import { useHydrated } from '../lib/use-hydrated'
import { AccessibilityControls, useApplyStoredPrefs } from './accessibility-panel'
import { ReactionButtons, ReactionsGrid, useReactions } from './reactions-grid'
import { NotifyPanel } from './notify-panel'
import { slab } from './surfaces'
import { Wheel, type WheelItem } from './corner-menu/wheel'

const COPIED_MS = 1500
const PANEL_SPRING = { type: 'spring', stiffness: 420, damping: 32 } as const
const TRIGGER_ICON = 'col-start-1 row-start-1 h-5 w-5 transition-[opacity,transform] duration-200 motion-reduce:transition-none'

type Open = 'none' | 'wheel' | 'reactions' | 'a11y' | 'notify'
type Item = WheelItem & { onSelect: () => void }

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
  const allReactions = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const panelId = useId()
  const gridId = useId()

  useApplyStoredPrefs()
  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  // Leaving the post takes its reactions panel with it.
  const hasReactions = slug !== null && reactions.counts !== null
  useEffect(() => {
    if (!hasReactions) setOpen((o) => (o === 'reactions' ? 'none' : o))
  }, [hasReactions])

  // A pill tap that fails to save has nowhere to say so; the grid carries the failure line.
  useEffect(() => {
    if (reactions.failed) setOpen((o) => (o === 'none' ? 'reactions' : o))
  }, [reactions.failed])

  useEffect(() => {
    if (open === 'none') return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen('none')
      // The grid opens from the pill's + button, which stays mounted, so focus returns there.
      ;(open === 'reactions' ? allReactions : trigger).current?.focus()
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
    // A copied-link timer from an earlier opening would otherwise close this one.
    clearTimeout(copiedTimer.current)
    setCopied(false)
    if (open !== 'wheel') return
    setActive(0)
    itemRefs.current[0]?.focus()
  }, [open])

  if (!hydrated) return null

  // A panel item hands focus to the trigger: the wheel unmounts, and Tab from the trigger enters the panel.
  const openPanel = (panel: 'a11y' | 'notify') => {
    setOpen(panel)
    trigger.current?.focus()
  }

  const share = () => {
    const method = 'share' in navigator ? 'native' : 'copy'
    const data = { title: document.title, url: shareUrl(location.href, method, slug) }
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
        trigger.current?.focus()
      }, COPIED_MS)
    }, () => {})
  }

  const counts = reactions.counts

  const items: Item[] = [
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
    { id: 'notify', label: t('notify.menu'), icon: lucide(Bell), onSelect: () => openPanel('notify') },
    { id: 'share', label: t('menu.share'), icon: lucide(Share2), onSelect: share },
  ]
  const wheelOpen = open === 'wheel'
  const chip = copied ? t('menu.copied') : wheelOpen ? hovered : null
  const isOpen = open !== 'none'

  const focusItem = (i: number) => {
    const next = (i + items.length) % items.length
    setActive(next)
    itemRefs.current[next]?.focus()
  }
  const onWheelKey = (e: KeyboardEvent) => {
    // The arc sweeps from straight up towards the screen centre, so "left" means next on the right corner.
    const inward = side === 'right' ? 'ArrowLeft' : 'ArrowRight'
    const outward = side === 'right' ? 'ArrowRight' : 'ArrowLeft'
    const step = ({ ArrowUp: -1, ArrowDown: 1, [outward]: -1, [inward]: 1 } as Record<string, number>)[e.key]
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
      {/* Before the trigger in the DOM, so Tab from the + button reaches the grid through the trigger's close button. */}
      <AnimatePresence>
        {hasReactions && counts && !wheelOpen && (
          <motion.div
            key="pill"
            data-reactions-pill
            role="group"
            aria-label={t('menu.reactions')}
            className={`fixed bottom-[calc(1.5rem+var(--corner-lift,0px))] ${left ? 'left-[5.25rem]' : 'right-[5.25rem]'} z-50 flex h-12 items-center gap-1.5 p-0.5 ${slab}`}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: reduce ? instant : PANEL_SPRING }}
            exit={{ opacity: 0, transition: reduce ? instant : { duration: 0.1 } }}
          >
            <span aria-hidden className="hidden pl-2.5 pr-1 font-mono text-[11px] uppercase tracking-wider sm:inline">
              {t('menu.reactions')}
            </span>
            <ReactionButtons {...reactions} counts={counts} list={reactions.quick} chip />
            <button
              ref={allReactions}
              type="button"
              aria-label={t('reactions.group')}
              aria-expanded={open === 'reactions'}
              aria-controls={open === 'reactions' ? gridId : undefined}
              onClick={() => setOpen(open === 'reactions' ? 'none' : 'reactions')}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md hover:bg-charcoal/5 dark:hover:bg-bone/10"
            >
              <Plus className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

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
          // The site-wide :focus-visible rule squares the corners of whatever holds focus; the ! outranks it.
          className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full! border border-charcoal/20 bg-bone shadow-lg dark:border-bone/20 dark:bg-charcoal"
        >
          {/* Both icons share one grid cell and swap with a quarter turn. */}
          <span className="grid text-charcoal dark:text-bone">
            <Sparkles className={`${TRIGGER_ICON} ${isOpen ? 'rotate-90 scale-50 opacity-0' : ''}`} />
            <X className={`${TRIGGER_ICON} ${isOpen ? '' : '-rotate-90 scale-50 opacity-0'}`} />
          </span>
        </button>
        <Wheel
          items={items}
          activeIndex={active}
          open={wheelOpen}
          side={left ? 'left' : 'right'}
          caption={chip}
          menuId={panelId}
          menuLabel={t('menu.open')}
          itemRef={(i) => (el) => {
            itemRefs.current[i] = el
          }}
          onSelect={(id) => items.find((item) => item.id === id)?.onSelect()}
          onActivate={setActive}
          onHover={setHovered}
          onKeyDown={onWheelKey}
        />
      </div>

      <AnimatePresence>
        {open === 'reactions' && counts && (
          <motion.div
            key="reactions"
            id={gridId}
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
        {open === 'notify' && (
          <motion.div
            key="notify"
            role="group"
            aria-label={t('notify.menu')}
            className={`${panelClass} w-72 rounded-lg border border-charcoal/20 bg-bone p-4 shadow-xl dark:border-bone/20 dark:bg-charcoal`}
            {...panelMotion}
          >
            <NotifyPanel />
          </motion.div>
        )}
      </AnimatePresence>

      <p role="status" aria-live="polite" className="sr-only">
        {copied ? t('menu.copied') : reactions.failed ? t('reactions.failed') : ''}
      </p>
    </div>
  )
}
