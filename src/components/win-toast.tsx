import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { play } from 'cuelume'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { wins } from '../content/wins'
import { posts } from '../lib/posts'
import { publishedPostPath, winToastDue } from '../lib/wins'
import { useLocalePath } from '../i18n/use-locale-path'
import { prefersReducedMotion } from '../lib/motion'
import { isPostPath } from '../lib/notify'
import { useHydrated } from '../lib/use-hydrated'
import { TLink } from './page-transition'
import { filledButton, slab } from './surfaces'

const OPEN_DELAY_MS = 1500
const seenKey = (id: string) => `win-toast-seen:${id}`

export default function WinToast() {
  const hydrated = useHydrated()
  const { pathname } = useLocation()
  const lp = useLocalePath()
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const win = wins[0]

  useEffect(() => {
    if (!hydrated || !win) return
    const due = winToastDue({
      today: new Date().toISOString().slice(0, 10),
      toastUntil: win.toastUntil,
      onPostPage: isPostPath(pathname),
      seen: localStorage.getItem(seenKey(win.id)) !== null,
    })
    if (!due) return
    const timer = setTimeout(() => {
      setOpen(true)
      play('ready', { emphasis: 'subtle' })
    }, OPEN_DELAY_MS)
    return () => clearTimeout(timer)
  }, [hydrated, pathname, win])

  if (!win) return null
  const dismiss = () => {
    localStorage.setItem(seenKey(win.id), '1')
    setOpen(false)
  }
  const still = prefersReducedMotion()

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="status"
          initial={still ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={still ? { opacity: 0 } : { opacity: 0, y: 16 }}
          className={`${slab} fixed bottom-6 left-6 z-50 w-[min(22rem,calc(100vw-3rem))] border border-gold/50 p-4`}
        >
          <button type="button" data-cuelume-close onClick={dismiss} aria-label={t('notify.close')} className="absolute right-3 top-3 cursor-pointer opacity-50 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">勝 · {t('wins.news')}</div>
          <p className="mt-2 font-display text-lg font-black leading-tight">
            {t('wins.toastTitle', { count: win.placements.length, event: win.event })}
          </p>
          <p className="mt-1 font-mono text-xs opacity-70">
            {win.placements.map((p) => `${p.place} ${p.track}`).join(' · ')}
          </p>
          <TLink
            to={lp(publishedPostPath(win.post, posts.map((p) => p.slug)) ?? win.project)}
            onClick={dismiss}
            className={`${filledButton} mt-3 inline-block px-3 py-1.5 font-mono text-xs`}
          >
            {t('wins.readHow')}
          </TLink>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
