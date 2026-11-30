import { lazy, Suspense } from 'react'
import { useHydrated } from '../lib/use-hydrated'
import { useDarkMode } from '../lib/use-dark-mode'
import { useReducedMotion } from '../lib/pet/reduced-motion'
import { usePetPrefs } from '../lib/pet/prefs-store'
import { isSnowSeason } from '../lib/pet/season'

const PixelSnow = lazy(() => import('./react-bits/bg/PixelSnow'))

// Sparse on purpose: the React Bits defaults read as a blizzard over body text.
// The layer never takes clicks; PixelSnow listens for the pointer on window, so the
// cursor still brushes flakes aside.
export function SeasonalSnow() {
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const dark = useDarkMode()
  const [prefs] = usePetPrefs()
  if (!hydrated || reduced || !prefs.snow || !isSnowSeason(new Date())) return null
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30">
      <Suspense fallback={null}>
        <PixelSnow
          color={dark ? '#f5f2eb' : '#8a94a6'}
          lightMode={!dark}
          density={0.12}
          speed={0.5}
          wind={0.15}
          sway={0.4}
          flakeSize={0.5}
          pixelSize={2}
          glow={0.3}
          twinkle={0.2}
          opacity={0.55}
        />
      </Suspense>
    </div>
  )
}
