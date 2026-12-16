import { lazy, Suspense, useEffect, useState } from 'react'
import { useHydrated } from '../lib/use-hydrated'
import { useDarkMode } from '../lib/use-dark-mode'
import { useReducedMotion } from '../lib/pet/reduced-motion'
import { usePetPrefs } from '../lib/pet/prefs-store'
import { isSnowSeason } from '../lib/pet/season'

const PixelSnow = lazy(() => import('./react-bits/bg/PixelSnow'))

// A full-screen shader on a software WebGL renderer runs every frame on the CPU: PageSpeed's
// GPU-less phone spent 20 s of main thread on it and scored the home page 35.
function hasHardwareWebGL() {
  const gl = document.createElement('canvas').getContext('webgl')
  if (!gl) return false
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return !/swiftshader|llvmpipe|software/i.test(renderer)
}

// Decides once the page has loaded and the main thread is idle, so neither the probe
// context nor the shader competes with the first render.
function useSnowCanRun() {
  const [canRun, setCanRun] = useState(false)
  useEffect(() => {
    let idleId: number | undefined
    const decide = () => setCanRun(hasHardwareWebGL())
    const start = () => {
      idleId = window.requestIdleCallback
        ? window.requestIdleCallback(decide, { timeout: 3000 })
        : window.setTimeout(decide, 1000)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      if (idleId === undefined) return
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleId)
      else window.clearTimeout(idleId)
    }
  }, [])
  return canRun
}

// Sparse on purpose: the React Bits defaults read as a blizzard over body text.
// The layer never takes clicks; PixelSnow listens for the pointer on window, so the
// cursor still brushes flakes aside.
export function SeasonalSnow() {
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const dark = useDarkMode()
  const [prefs] = usePetPrefs()
  const canRun = useSnowCanRun()
  if (!hydrated || !canRun || reduced || !prefs.snow || !isSnowSeason(new Date())) return null
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30">
      <Suspense fallback={null}>
        <PixelSnow
          // On bone, a grey flake with a white core disappears; an icy blue at higher opacity reads as snow.
          color={dark ? '#f5f2eb' : '#5b7fb8'}
          lightMode={!dark}
          density={0.12}
          speed={0.5}
          wind={0.15}
          sway={0.4}
          flakeSize={0.5}
          pixelSize={2}
          glow={0.3}
          twinkle={0.2}
          opacity={dark ? 0.55 : 0.8}
        />
      </Suspense>
    </div>
  )
}
