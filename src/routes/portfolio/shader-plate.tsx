import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import { getDevice, mountShader, packParams, withColors, type Mounted, type Runtime } from '../../lib/serum-host'
import type { Plate } from './plates'
import './plate.css'

const runtimes = new Map<string, Promise<Runtime>>()

function loadRuntime(shader: string) {
  const cached = runtimes.get(shader)
  if (cached) return cached
  const runtime = fetch(`/assets/portfolio/plates/${shader}.json`).then((response) => {
    if (!response.ok) throw new Error(`${response.status}`)
    return response.json() as Promise<Runtime>
  })
  runtimes.set(shader, runtime)
  runtime.catch(() => runtimes.delete(shader))
  return runtime
}

// Both the OS setting and the accessibility panel's class can change while the page is open.
function subscribeMotion(onChange: () => void) {
  const query = matchMedia('(prefers-reduced-motion: reduce)')
  const classes = new MutationObserver(onChange)
  query.addEventListener('change', onChange)
  classes.observe(document.documentElement, { attributeFilter: ['class'] })
  return () => {
    query.removeEventListener('change', onChange)
    classes.disconnect()
  }
}

const canAnimate = () => 'gpu' in navigator && !prefersReducedMotion()

// Draws `plate` into the canvas until the returned cleanup runs. onDrawn reports which shader the
// canvas is showing, or null once its contents can no longer be trusted.
function runPlate(wrapper: HTMLElement, canvas: HTMLCanvasElement, plate: Plate, onDrawn: (shader: string | null) => void) {
  let stopped = false
  let onScreen = false
  let request = 0
  let mounted: Mounted | null = null
  let context: GPUCanvasContext | null = null
  let size = { width: canvas.clientWidth, height: canvas.clientHeight }
  let pointer = { x: 0.5, y: 0.5 }

  const tick = (ms: number) => {
    request = 0
    if (!mounted || !context || !onScreen || document.hidden) return
    const dpr = Math.min(window.devicePixelRatio, 1.5)
    const width = Math.max(1, Math.round(size.width * dpr))
    const height = Math.max(1, Math.round(size.height * dpr))
    // Assigning either one clears the canvas, even to the same number.
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    try {
      mounted.draw(context, { width, height, time: ms / 1000, dpr, pointerX: pointer.x, pointerY: pointer.y, seed: 0 })
    } catch {
      onDrawn(null)
      return
    }
    onDrawn(plate.shader)
    schedule()
  }
  const schedule = () => {
    if (!stopped && !request) request = requestAnimationFrame(tick)
  }

  const viewport = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting
    schedule()
  })
  viewport.observe(wrapper)
  const resize = new ResizeObserver(([entry]) => {
    size = entry.contentRect
  })
  resize.observe(wrapper)
  document.addEventListener('visibilitychange', schedule)

  const pointerArea = wrapper.closest<HTMLElement>('[data-plate-pointer]') ?? wrapper
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  const follow = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    if (box.width && box.height) pointer = { x: clamp((e.clientX - box.left) / box.width), y: clamp((e.clientY - box.top) / box.height) }
  }
  const rest = () => {
    pointer = { x: 0.5, y: 0.5 }
  }
  pointerArea.addEventListener('pointermove', follow)
  pointerArea.addEventListener('pointerleave', rest)

  const start = async () => {
    const [device, runtime] = await Promise.all([getDevice(), loadRuntime(plate.shader)])
    if (stopped || !device || !navigator.gpu) return
    const format = navigator.gpu.getPreferredCanvasFormat()
    const shader = await mountShader(device, runtime, format)
    context = stopped ? null : canvas.getContext('webgpu')
    if (!context) return shader.destroy()
    context.configure({ device, format, alphaMode: 'premultiplied' })
    const settings = Object.fromEntries(Object.entries(plate.settings ?? {}).map(([key, value]) => [key, [value]]))
    shader.setParams(packParams(runtime.layout, runtime.size, { ...withColors(runtime.values, plate.colors), ...settings }))
    mounted = shader
    schedule()
  }
  // Every failure ends the same way: the canvas stays hidden and the still shows.
  start().catch(() => {})

  return () => {
    stopped = true
    cancelAnimationFrame(request)
    viewport.disconnect()
    resize.disconnect()
    document.removeEventListener('visibilitychange', schedule)
    pointerArea.removeEventListener('pointermove', follow)
    pointerArea.removeEventListener('pointerleave', rest)
    mounted?.destroy()
  }
}

export function ShaderPlate({ plate, playing, className = '' }: { plate: Plate; playing: boolean; className?: string }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  // The server snapshot keeps the prerender and the hydrating render to the still alone.
  const animated = useSyncExternalStore(subscribeMotion, canAnimate, () => false)
  const [drawnShader, setDrawnShader] = useState<string | null>(null)

  useEffect(() => {
    if (!animated || !playing || !wrapper.current || !canvas.current) return
    return runPlate(wrapper.current, canvas.current, plate, setDrawnShader)
  }, [animated, playing, plate])

  return (
    <div ref={wrapper} className={`pf-plate ${className}`}>
      <img src={`/assets/portfolio/plates/${plate.shader}.webp`} alt="" loading="lazy" />
      {/* Hidden until it has drawn this shader, so a swap shows the new still and not the old frame. */}
      {animated && <canvas ref={canvas} aria-hidden="true" style={{ opacity: drawnShader === plate.shader ? 1 : 0 }} />}
    </div>
  )
}
