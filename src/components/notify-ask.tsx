import { AnimatePresence, motion } from 'framer-motion'
import { Bell, BellRing, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { prefersReducedMotion } from '../lib/motion'
import { shouldAskNow } from '../lib/notify'
import { a11ySide } from '../lib/pet/corners'
import { usePersona } from '../lib/pet/persona'
import { usePetPrefs } from '../lib/pet/prefs-store'
import { useHydrated } from '../lib/use-hydrated'
import { useNotify, type NotifyPhase } from '../lib/use-notify'
import { StagePet } from './pet/stage-pet'
import { filledButton, slab } from './surfaces'

const OPEN_DELAY_MS = 3000
const AUTO_CLOSE_MS = 2500
type Shown = 'idle' | 'asking' | 'on' | 'blocked'
type Side = 'left' | 'right'

const shownFrom = (phase: NotifyPhase): Shown => (phase === 'asking' || phase === 'on' || phase === 'blocked' ? phase : 'idle')

export default function NotifyAsk() {
  const hydrated = useHydrated()
  const { pathname } = useLocation()
  const side = a11ySide(usePersona())
  const [prefs] = usePetPrefs()
  const [open, setOpen] = useState(false)

  // The subscription is read fresh on every post: the bell panel keeps its own state and can
  // subscribe or unsubscribe between posts.
  useEffect(() => {
    setOpen(false)
    if (!hydrated) return
    let live = true
    let timer: ReturnType<typeof setTimeout> | undefined
    shouldAskNow(navigator, window, pathname)
      .then((ask) => {
        if (live && ask) timer = setTimeout(() => setOpen(true), OPEN_DELAY_MS)
      })
      .catch(() => {})
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [hydrated, pathname])

  const close = useCallback(() => setOpen(false), [])
  if (!hydrated) return null
  return <AnimatePresence>{open && <Popup key="popup" stoat={prefs.on} side={side} close={close} />}</AnimatePresence>
}

// Mounted only while open, so its useNotify state is read fresh each time it appears.
function Popup({ stoat, side, close }: { stoat: boolean; side: Side; close: () => void }) {
  const notify = useNotify(true)
  const state = shownFrom(notify.phase)
  // An 'on' reached without passing through 'asking' means the browser was already subscribed
  // when this mounted (subscribed during the 3 s delay); the end state is only for a click here.
  const asked = useRef(false)
  useEffect(() => {
    if (notify.phase === 'asking') asked.current = true
  }, [notify.phase])
  const alreadyOn = notify.phase === 'on' && !asked.current
  const unavailable = notify.phase === 'none' || notify.phase === 'ios-browser' || alreadyOn

  useEffect(() => {
    if (unavailable) close()
  }, [unavailable, close])

  useEffect(() => {
    if (state !== 'on' && state !== 'blocked') return
    const timer = setTimeout(close, AUTO_CLOSE_MS)
    return () => clearTimeout(timer)
  }, [state, close])

  if (alreadyOn) return null
  const props = { state, ready: notify.ready, turnOn: notify.turnOn, close, side }
  return stoat ? <StoatAsk {...props} /> : <WheelBubble {...props} />
}

type AskProps = { state: Shown; ready: boolean; turnOn: () => void; close: () => void; side: Side }

const RISE = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 30 } },
  exit: { opacity: 0, y: 12, transition: { duration: 0.15 } },
} as const
const SCALE_IN = {
  initial: { opacity: 0, scale: 0.6 },
  animate: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 26 } },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.12 } },
} as const
const FADE = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }

function RingingBell({ ring, className }: { ring: boolean; className: string }) {
  const Icon = ring ? BellRing : Bell
  return (
    <motion.span
      className="inline-flex origin-top"
      animate={ring && !prefersReducedMotion() ? { rotate: [0, -16, 13, -9, 6, -3, 0] } : { rotate: 0 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
    >
      <Icon className={`${className} ${ring ? 'text-gold' : ''}`} />
    </motion.span>
  )
}

function CloseX({ onClick, className = '' }: { onClick: () => void; className?: string }) {
  const { t } = useTranslation()
  return (
    <button type="button" onClick={onClick} aria-label={t('notify.close')} className={`absolute right-2 top-2 rounded p-1 opacity-60 hover:text-gold hover:opacity-100 ${className}`}>
      <X className="h-3.5 w-3.5" />
    </button>
  )
}

function WheelBubble({ state, ready, turnOn, close, side }: AskProps) {
  const { t } = useTranslation()
  const line = t(`notify.wheel.${state}`)
  return (
    <motion.div
      role="dialog"
      aria-label={t('notify.menu')}
      {...(prefersReducedMotion() ? FADE : SCALE_IN)}
      style={{ transformOrigin: `bottom ${side}` }}
      className={`notify-ask fixed bottom-[calc(5.25rem+var(--corner-lift,0px))] z-50 ${side === 'right' ? 'right-6' : 'left-6'} w-64 p-4 pr-9 ${slab}`}
    >
      <CloseX onClick={close} />
      <p role="status" aria-live="polite" className="sr-only">
        {line}
      </p>
      <p aria-hidden className="flex items-center gap-2 text-sm font-semibold">
        <RingingBell ring={state === 'on'} className="h-4 w-4 shrink-0" />
        {line}
      </p>
      {state === 'idle' && (
        <button type="button" onClick={turnOn} disabled={!ready} className={`${filledButton} mt-3 px-3 py-1.5 text-sm font-semibold disabled:opacity-60`}>
          {t('notify.wheel.yes')}
        </button>
      )}
      <span className={`absolute -bottom-1.5 ${side === 'right' ? 'right-5' : 'left-5'} h-3 w-3 rotate-45 bg-bone dark:bg-charcoal`} />
    </motion.div>
  )
}

// The bubble sits on the screen-centre side of the stoat. From sm up the stoat stands on the
// reactions pill, which takes the bottom row beside the corner button on every post.
// Only the bubble takes taps: the container's box is larger than what it draws, and its empty part
// lies over page controls such as the spatial post's Chapters button.
function StoatAsk({ state, ready, turnOn, close, side }: AskProps) {
  const { t } = useTranslation()
  const tail = side === 'right' ? '-right-2 border-r-2 border-t-2' : '-left-2 border-b-2 border-l-2'
  return (
    <motion.div
      role="dialog"
      aria-label={t('notify.menu')}
      {...(prefersReducedMotion() ? FADE : RISE)}
      className={`notify-ask pointer-events-none fixed bottom-[calc(5.25rem+var(--corner-lift,0px))] z-50 flex flex-col-reverse gap-1 sm:bottom-[calc(4.5rem+var(--corner-lift,0px))] sm:flex-row sm:items-end sm:gap-2 ${side === 'right' ? 'right-4 items-end sm:right-24 sm:flex-row-reverse' : 'left-4 items-start sm:left-24'}`}
    >
      <StagePet clip="happy" scale={3} flip={side === 'right'} />
      <StoatBubble state={state} ready={ready} turnOn={turnOn} close={close} className="pointer-events-auto sm:mb-16">
        <span className={`absolute bottom-3 hidden h-3 w-3 rotate-45 border-charcoal sm:block bg-bone dark:border-bone dark:bg-charcoal ${tail}`} />
      </StoatBubble>
    </motion.div>
  )
}

function StoatBubble({ state, ready, turnOn, close, className, children }: Omit<AskProps, 'side'> & { className: string; children?: ReactNode }) {
  const { t } = useTranslation()
  const line = t(`notify.stoat.${state}`)
  return (
    <div className={`relative w-56 border-2 border-charcoal bg-bone p-3 pr-8 font-mono text-xs text-charcoal dark:border-bone dark:bg-charcoal dark:text-bone ${className}`}>
      <CloseX onClick={close} className="right-1 top-1" />
      <p role="status" aria-live="polite" className="sr-only">
        {line}
      </p>
      <p aria-hidden className="flex items-center gap-1.5">
        {state === 'on' && <RingingBell ring className="h-3.5 w-3.5 shrink-0" />}
        {line}
      </p>
      {state === 'idle' && (
        <button type="button" onClick={turnOn} disabled={!ready} className="mt-3 border-2 border-current px-2 py-0.5 hover:bg-gold hover:text-charcoal disabled:opacity-60">
          [ {t('notify.stoat.yes')} ]
        </button>
      )}
      {children}
    </div>
  )
}

// The same ask, in the page flow at the end of a post, for phones: the floating one covers the
// end mark there. global.css hides .notify-ask below md while this wrapper is on the page, and
// the wrapper has no height of its own, so a reader who is not asked gets no gap.
export function NotifyInFlow() {
  const hydrated = useHydrated()
  const { pathname } = useLocation()
  const [ask, setAsk] = useState(false)

  useEffect(() => {
    setAsk(false)
    if (!hydrated) return
    let live = true
    shouldAskNow(navigator, window, pathname)
      .then((yes) => live && setAsk(yes))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [hydrated, pathname])

  const close = useCallback(() => setAsk(false), [])
  return (
    <div data-notify-inflow className="md:hidden">
      {ask && <InFlowAsk close={close} />}
    </div>
  )
}

function InFlowAsk({ close }: { close: () => void }) {
  const { t } = useTranslation()
  const notify = useNotify(true)
  if (notify.phase === 'none' || notify.phase === 'ios-browser') return null
  return (
    <div role="group" aria-label={t('notify.menu')} className="mt-12 flex items-end gap-2">
      <StoatBubble state={shownFrom(notify.phase)} ready={notify.ready} turnOn={notify.turnOn} close={close} className="" />
      <StagePet clip="happy" scale={3} flip />
    </div>
  )
}
