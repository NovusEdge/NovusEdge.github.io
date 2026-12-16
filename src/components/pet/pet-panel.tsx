import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PawPrint, X } from 'lucide-react'
import { closePetPanel, openPetPanel, usePetPanelOpen } from '../../lib/pet/panel-store'
import { deskSide } from '../../lib/pet/corners'
import { usePersona } from '../../lib/pet/persona'
import { usePetPrefs } from '../../lib/pet/prefs-store'
import { isSnowSeason } from '../../lib/pet/season'

export function PetPanel() {
  const { t } = useTranslation()
  const open = usePetPanelOpen()
  const [prefs, setPrefs] = usePetPrefs()
  const persona = usePersona()
  const onLeft = deskSide(persona) === 'left'
  const paw = onLeft ? 'left-6' : 'right-6'
  const panel = onLeft ? 'left-4' : 'right-4'
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closePetPanel()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!mounted) return null
  return (
    <>
      {/* with the friends off there is no desk to click, so a paw stands in for it */}
      {!prefs.on && (
        <button
          type="button"
          aria-label={t('pet.settings')}
          aria-expanded={open}
          data-pet-paw
          onClick={() => (open ? closePetPanel() : openPetPanel())}
          className={`fixed bottom-[calc(1.5rem+var(--corner-lift,0px))] ${paw} z-50 flex h-12 w-12 items-center justify-center rounded-full border border-charcoal/20 bg-bone shadow-lg transition-transform hover:scale-105 dark:border-bone/20 dark:bg-charcoal`}
        >
          <PawPrint className="h-5 w-5 text-charcoal dark:text-bone" />
        </button>
      )}
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={closePetPanel} />
          <div
            role="dialog"
            aria-label={t('pet.title')}
            className={`fixed bottom-[calc(8rem+var(--corner-lift,0px))] ${panel} z-50 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-charcoal/20 bg-bone p-4 shadow-xl dark:border-bone/20 dark:bg-charcoal`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-sm font-semibold uppercase tracking-wider">{t('pet.title')}</h2>
              <button type="button" autoFocus aria-label={t('pet.close')} onClick={closePetPanel} className="text-charcoal/60 hover:text-charcoal dark:text-bone/60 dark:hover:text-bone">
                <X className="h-4 w-4" />
              </button>
            </div>
            <OnOff legend={t('pet.friends')} value={prefs.on} onChange={(on) => setPrefs({ ...prefs, on })} />
            {isSnowSeason(new Date()) && (
              <OnOff legend={t('pet.snow')} value={prefs.snow} onChange={(snow) => setPrefs({ ...prefs, snow })} />
            )}
          </div>
        </>
      )}
    </>
  )
}

function OnOff({ legend, value, onChange }: { legend: string; value: boolean; onChange: (v: boolean) => void }) {
  const { t } = useTranslation()
  return (
    <fieldset className="mt-3">
      <legend className="mb-1.5 font-mono text-xs uppercase tracking-wider text-charcoal/60 dark:text-bone/60">{legend}</legend>
      <div className="flex gap-1.5">
        {([true, false] as const).map((v) => (
          <button
            key={String(v)}
            type="button"
            aria-pressed={value === v}
            onClick={() => onChange(v)}
            className="rounded border border-charcoal/20 px-2.5 py-1 text-sm aria-pressed:border-gold aria-pressed:bg-gold/15 dark:border-bone/20"
          >
            {t(v ? 'pet.on' : 'pet.off')}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
