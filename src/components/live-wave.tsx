import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { prefersReducedMotion } from '../lib/motion'

// After audiocn's LiveWaveform (https://github.com/audiocn/ui, MIT, Copyright (c) 2026 OrcDev):
// the scrolling mirrored bars and the idle dotted rule are its look; the drawing is this file's own,
// read straight off a Web Audio analyser instead of audiocn's frame-source pipeline.

const BAR = 2
const GAP = 2
const SAMPLE_MS = 45

// createMediaElementSource throws if called twice on one element, and it reroutes the element's
// output, so the graph is built once per element and kept for its lifetime.
const graphs = new WeakMap<HTMLAudioElement, { context: AudioContext; analyser: AnalyserNode }>()

function graphFor(audio: HTMLAudioElement) {
  let graph = graphs.get(audio)
  if (!graph) {
    const context = new AudioContext()
    const analyser = context.createAnalyser()
    analyser.fftSize = 1024
    analyser.smoothingTimeConstant = 0.8
    context.createMediaElementSource(audio).connect(analyser)
    analyser.connect(context.destination)
    graph = { context, analyser }
    graphs.set(audio, graph)
  }
  return graph
}

export function LiveWave({
  audio,
  playing,
  className = '',
}: {
  audio: RefObject<HTMLAudioElement | null>
  playing: boolean
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const history = useRef<number[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const fit = () => {
      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    fit()

    const idle = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = getComputedStyle(canvas).color
      ctx.globalAlpha = 0.35
      for (let x = 0; x < w; x += (BAR + GAP) * 2) ctx.fillRect(x, h / 2 - 0.5, BAR, 1)
      ctx.globalAlpha = 1
    }

    const element = audio.current
    if (!playing || !element || prefersReducedMotion()) {
      if (!history.current.length || prefersReducedMotion()) idle()
      return
    }

    const { context, analyser } = graphFor(element)
    void context.resume()
    const samples = new Float32Array(analyser.fftSize)
    let frame = 0
    let lastSample = 0

    const draw = (now: number) => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (now - lastSample > SAMPLE_MS) {
        lastSample = now
        analyser.getFloatTimeDomainData(samples)
        let sum = 0
        for (const s of samples) sum += s * s
        const level = Math.min(1, Math.sqrt(sum / samples.length) * 3.2)
        const capacity = Math.ceil(w / (BAR + GAP))
        history.current = [...history.current, level].slice(-capacity)
      }
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = getComputedStyle(canvas).color
      const levels = history.current
      const fade = w * 0.18
      for (let i = 0; i < levels.length; i++) {
        const x = w - (levels.length - i) * (BAR + GAP)
        const height = Math.max(1, levels[i] * h)
        ctx.globalAlpha = x < fade ? Math.max(0.08, x / fade) : 1
        ctx.beginPath()
        ctx.roundRect(x, (h - height) / 2, BAR, height, BAR / 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    const observer = new ResizeObserver(fit)
    observer.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [audio, playing])

  return <canvas ref={canvasRef} aria-hidden className={className} />
}

// After audiocn's Waveform: the whole recording as bars, the played part in ink, a gold cursor at
// the playhead and a hover line with its time. Dragging on it seeks, like dragging the progress bar.
export function SeekWave({
  peaks,
  progress,
  hover,
  label,
  onHover,
  onSeek,
}: {
  peaks: number[]
  progress: number
  hover: number | null
  label: string
  onHover: (fraction: number | null) => void
  onSeek: (fraction: number) => void
}) {
  const lastHover = useRef(0)
  if (hover !== null) lastHover.current = hover
  const shownHover = lastHover.current
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    return Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
  }
  return (
    <div
      className="relative h-full cursor-pointer touch-none select-none"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        onSeek(at(e))
      }}
      onPointerMove={(e) => {
        onHover(at(e))
        if (e.currentTarget.hasPointerCapture(e.pointerId)) onSeek(at(e))
      }}
      onPointerLeave={() => onHover(null)}
    >
      <svg viewBox={`0 0 ${peaks.length} 100`} preserveAspectRatio="none" aria-hidden className="size-full">
        {peaks.map((peak, i) => {
          const height = Math.max(4, peak * 100)
          const played = (i + 0.5) / peaks.length <= progress
          return (
            <rect
              key={i}
              x={i + 0.25}
              y={(100 - height) / 2}
              width={0.5}
              height={height}
              className={`transition-[fill] duration-200 ${played ? 'fill-charcoal dark:fill-bone' : 'fill-charcoal/20 dark:fill-bone/25'}`}
            />
          )
        })}
      </svg>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-gold transition-[left] duration-100 ease-linear motion-reduce:transition-none"
        style={{ left: `${progress * 100}%` }}
      />
      {/* Stays mounted at its last spot so leaving the wave fades the line out instead of cutting it. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 w-px bg-charcoal/40 transition-opacity duration-200 dark:bg-bone/40 ${hover === null ? 'opacity-0' : 'opacity-100'}`}
        style={{ left: `${shownHover * 100}%` }}
      >
        {/* Inside the wave's box: the pop-up panel clips anything above it. */}
        <span
          className={`absolute top-0 ${shownHover > 0.85 ? 'right-1.5' : 'left-1.5'} rounded-[6px] bg-charcoal px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums text-bone dark:bg-bone dark:text-charcoal`}
        >
          {label}
        </span>
      </span>
    </div>
  )
}
