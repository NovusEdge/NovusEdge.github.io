import { Rss } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNotify } from '../lib/use-notify'
import { filledButton } from './surfaces'

export function NotifyPanel() {
  const { t } = useTranslation()
  const { phase, ready, turnOn, turnOff } = useNotify(true)
  const line = {
    loading: '',
    off: t('notify.panel.off'),
    asking: t('notify.wheel.asking'),
    on: t('notify.panel.on'),
    blocked: t('notify.panel.blocked'),
    'ios-browser': t('notify.panel.ios'),
    none: t('notify.panel.none'),
  }[phase]
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p aria-live="polite">{line}</p>
      {phase === 'off' && (
        <button type="button" onClick={turnOn} disabled={!ready} className={`${filledButton} self-start px-3 py-1.5 font-semibold disabled:opacity-60`}>
          {t('notify.panel.turnOn')}
        </button>
      )}
      {phase === 'on' && (
        <button type="button" onClick={() => void turnOff()} className="self-start underline underline-offset-4 hover:text-gold">
          {t('notify.panel.turnOff')}
        </button>
      )}
      <a href="/feed.xml" className="inline-flex items-center gap-1.5 self-start font-mono text-xs uppercase tracking-[0.25em] opacity-70 hover:text-gold hover:opacity-100">
        <Rss className="h-3.5 w-3.5" /> {t('notify.panel.rss')}
      </a>
    </div>
  )
}
