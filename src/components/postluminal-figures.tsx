import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { animate, stagger, svg, utils } from 'animejs'
import { prefersReducedMotion } from '../lib/motion'
import { SHADER_PAIRS } from './shader-wipe'

// Figures for the Postluminal post. Styled by the .pl-fig rules in routes/portfolio/postluminal.css.
// Every number is from the run records in the Postluminal repo (runs/*.json, results/*.json).

// Comma syntax: anime.js animates these fills, and its colour parser rejects the space-separated form.
const GOLD = 'rgb(212, 160, 60)'
const INK = '#ededee'
const DIM = 'rgba(255, 255, 255, 0.14)'

type Cleanup = () => void

// Markup renders in its final state, so reduced motion and no-JS both show the finished figure.
// Otherwise the marked parts are hidden on mount and played once when the figure scrolls in:
// [data-in] fades up, [data-dot] pops in a grid ripple, [data-draw] strokes on, [data-grow] grows from the left.
function usePlayOnScroll(ref: RefObject<HTMLElement | null>, extra?: (root: HTMLElement) => Cleanup | void) {
  useEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return

    const fades = [...root.querySelectorAll('[data-in]')]
    const dots = [...root.querySelectorAll('[data-dot]')]
    const grows = [...root.querySelectorAll('[data-grow]')]
    const strokes = root.querySelectorAll<SVGGeometryElement>('[data-draw]')
    // anime.js throws on an empty target list, and not every figure has every kind of part.
    const lines = strokes.length ? svg.createDrawable(strokes) : []
    if (fades.length) utils.set(fades, { opacity: 0 })
    if (dots.length) utils.set(dots, { opacity: 0 })
    if (grows.length) utils.set(grows, { scaleX: 0 })
    if (lines.length) utils.set(lines, { draw: '0 0' })

    let stopExtra: Cleanup | void
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watcher.disconnect()
        const grid = root.dataset.grid?.split(',').map(Number) as [number, number] | undefined
        if (fades.length) animate(fades, { opacity: [0, 1], translateY: [8, 0], duration: 500, ease: 'outQuad', delay: stagger(Math.min(70, 900 / fades.length)) })
        if (dots.length) animate(dots, { opacity: [0, 1], scale: [0, 1], duration: 380, ease: 'outQuad', delay: stagger(grid ? 14 : 30, grid ? { grid, from: 'first' } : undefined) })
        if (grows.length) animate(grows, { scaleX: [0, 1], duration: 900, ease: 'outExpo', delay: stagger(140, { start: 300 }) })
        if (lines.length) animate(lines, { draw: ['0 0', '0 1'], duration: 1100, ease: 'inOutQuad', delay: stagger(180, { start: 200 }) })
        stopExtra = extra?.(root)
      },
      { threshold: 0.3 },
    )
    watcher.observe(root)
    return () => {
      watcher.disconnect()
      stopExtra?.()
      utils.remove([...fades, ...dots, ...grows, ...lines])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function Figure({ label, grid, extra, children }: { label: string; grid?: [number, number]; extra?: (root: HTMLElement) => Cleanup | void; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  usePlayOnScroll(ref, extra)
  return (
    <figure ref={ref} className="pl-fig" role="img" aria-label={label} data-grid={grid?.join(',')}>
      {children}
    </figure>
  )
}

function Node({ x, y, title, sub }: { x: number; y: number; title: string; sub: string }) {
  return (
    <g data-in>
      <rect className="node" x={x} y={y} width={130} height={52} rx={10} />
      <text className="hi" x={x + 65} y={y + 23} textAnchor="middle">{title}</text>
      <text x={x + 65} y={y + 40} textAnchor="middle">{sub}</text>
    </g>
  )
}

const PIPE_PATHS = {
  feed: 'M130 90 H180',
  pass: 'M310 80 C340 80 340 30 370 30 H530 C565 30 560 80 590 80',
  fail: 'M310 100 C340 100 340 154 370 154',
  fixed: 'M500 154 C545 154 545 100 590 100',
}

function runPipelineDots(root: HTMLElement): Cleanup {
  const runs = [...root.querySelectorAll<SVGCircleElement>('[data-rides]')].map((dot, i) => {
    const path = root.querySelector<SVGPathElement>(`[data-path="${dot.dataset.rides}"]`)!
    dot.style.opacity = '1'
    return animate(dot, { ...svg.createMotionPath(path), duration: 2200, ease: 'linear', loop: true, delay: i * 370 })
  })
  // The dots loop forever, so they stop while the figure is off screen.
  const watcher = new IntersectionObserver(([entry]) => runs.forEach((run) => (entry.isIntersecting ? run.play() : run.pause())))
  watcher.observe(root)
  return () => {
    watcher.disconnect()
    runs.forEach((run) => run.revert())
  }
}

function Pipeline() {
  return (
    <Figure label="8,000 generated shaders go through a rule-based converter. 5,752 compile and go straight to the renderer. 2,248 fail, are ported by the teacher model, then go to the renderer. The result is 5,610 training rows: 3,890 ports, 134 repairs and 1,586 general rows." extra={runPipelineDots}>
      <svg viewBox="0 0 720 256">
        {Object.entries(PIPE_PATHS).map(([name, d]) => (
          <path key={name} className="wire" data-path={name} data-draw d={d} />
        ))}
        {(['feed', 'feed', 'pass', 'pass', 'fail', 'fixed'] as const).map((name, i) => (
          <circle key={i} data-rides={name} r={3.5} fill={name === 'fail' || name === 'fixed' ? GOLD : INK} opacity={0} />
        ))}
        <Node x={0} y={64} title="Generator" sub="8,000 shaders" />
        <Node x={180} y={64} title="Converter" sub="text rules" />
        <Node x={370} y={128} title="Kimi K3.1 Pro" sub="teacher" />
        <Node x={590} y={64} title="Renderer" sub="pixel check" />
        <text data-in x={450} y={20} textAnchor="middle">5,752 compile</text>
        <text data-in x={435} y={118} textAnchor="middle" fill={GOLD}>2,248 fail</text>

        <text data-in className="hi" x={0} y={206}>5,610 training rows</text>
        <rect data-grow x={0} y={216} width={499} height={12} rx={2} fill={INK} />
        <rect data-grow x={501} y={216} width={15} height={12} rx={2} fill={GOLD} />
        <rect data-grow x={518} y={216} width={202} height={12} rx={2} fill="rgb(255 255 255 / 0.3)" />
        <text data-in x={0} y={248}>3,890 ports</text>
        <text data-in x={508} y={248} textAnchor="middle" fill={GOLD}>134 repairs</text>
        <text data-in x={720} y={248} textAnchor="end">1,586 general</text>
      </svg>
    </Figure>
  )
}

// The eval's clip holds three 960x540 panels side by side: the original, the base model's port, the tuned port.
const GRADED = SHADER_PAIRS.find((pair) => pair.id === 'r-paper-swirl')!
const PANEL_X = { original: 0, base: 972, port: 1944 }
const TILE = { w: 320, h: 180 }
// Differences are shown four times brighter. The clip is compressed video, so a correct port still leaves faint
// noise here that the eval's lossless frames do not have; that is why this figure shows no computed score.
const DIFF_GAIN = 4

function Grader() {
  const ref = useRef<HTMLElement>(null)
  const clip = useRef<HTMLVideoElement>(null)
  const [side, setSide] = useState<'port' | 'base'>('port')
  const shown = useRef(side)
  const paint = useRef(() => {})
  const outcome = GRADED[side]

  useEffect(() => {
    const video = clip.current!
    const [original, port, difference] = [...ref.current!.querySelectorAll('canvas')].map(
      (canvas) => canvas.getContext('2d', { willReadFrequently: true })!,
    )
    // The whole frame is shrunk in one draw and the panels are cut from that. Shrinking each panel in its own
    // draw resamples them differently, which lights up every edge of a port that matches.
    const sheet = document.createElement('canvas')
    sheet.width = 2904 / 3
    sheet.height = TILE.h
    const small = sheet.getContext('2d', { willReadFrequently: true })!
    paint.current = () => {
      if (video.readyState < 2) return
      small.drawImage(video, 0, 0, sheet.width, sheet.height)
      const left = small.getImageData(PANEL_X.original / 3, 0, TILE.w, TILE.h)
      const right = small.getImageData(PANEL_X[shown.current] / 3, 0, TILE.w, TILE.h)
      original.putImageData(left, 0, 0)
      port.putImageData(right, 0, 0)
      const a = left.data
      const b = right.data
      const out = difference.createImageData(TILE.w, TILE.h)
      for (let i = 0; i < a.length; i += 4) {
        // The eval's per-pixel measure: the largest difference on any one channel.
        const worst = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]))
        const level = Math.min(255, worst * DIFF_GAIN)
        out.data[i] = level
        out.data[i + 1] = level * 0.75
        out.data[i + 2] = level * 0.28
        out.data[i + 3] = 255
      }
      difference.putImageData(out, 0, 0)
    }

    const still = prefersReducedMotion()
    let frame = 0
    let lastPaint = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (now - lastPaint < 80) return
      lastPaint = now
      paint.current()
    }
    // Decoding and diffing only while the figure is on screen.
    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting || still) return video.pause()
      void video.play().catch(() => {})
      frame = requestAnimationFrame(loop)
    })
    watcher.observe(ref.current!)
    const paintOnce = () => paint.current()
    video.addEventListener('loadeddata', paintOnce)
    return () => {
      watcher.disconnect()
      cancelAnimationFrame(frame)
      video.removeEventListener('loadeddata', paintOnce)
    }
  }, [])

  const choose = (next: 'port' | 'base') => {
    shown.current = next
    setSide(next)
    paint.current()
  }

  return (
    <figure ref={ref} className="pl-fig pl-grade" aria-label="A frame of the original shader, the same frame from the port, and the difference between them. The tuned model's port leaves the difference black and passes. The base model's port does not compile and fails.">
      <div className="pl-tabs">
        {(['port', 'base'] as const).map((option) => (
          <button key={option} type="button" className="pl-tab" data-cuelume-toggle aria-pressed={side === option} onClick={() => choose(option)}>
            {option === 'port' ? 'Postluminal' : 'Ministral 3 8B'}
          </button>
        ))}
      </div>
      <video ref={clip} muted loop playsInline preload="auto" hidden>
        <source src={`/assets/portfolio/postluminal/${GRADED.id}.webm`} type="video/webm" />
        <source src={`/assets/portfolio/postluminal/${GRADED.id}.mp4`} type="video/mp4" />
      </video>
      <div className="pl-grade-tiles">
        {['Shadertoy', 'Godot port', 'Difference'].map((name) => (
          <div key={name}>
            <canvas width={TILE.w} height={TILE.h} />
            <span>{name}</span>
          </div>
        ))}
      </div>
      <div className="pl-grade-rule">
        <span className="pl-verdict" data-pass={outcome.passed}>
          <i />
          {outcome.passed ? 'Pass' : `Fail: ${outcome.reason}`}
        </span>
        <span>99.5% of pixels within 4 / 255</span>
        <span>mean difference at most 1.0 / 255</span>
        <span>6 frames: 2 sizes, 3 times</span>
      </div>
    </figure>
  )
}

// Fresh seed 1: 600 items, of which the rule-based converter ports 380 and fails 220.
const EASY = 380
const HARD = 220
const SYSTEMS = [
  { id: 'converter', label: 'Converter', easy: 380, hard: 0 },
  { id: 'base', label: 'Base model', easy: 144, hard: 24 },
  { id: 'sft0', label: 'SFT-0', easy: 380, hard: 0 },
  { id: 'sftb', label: 'SFT-B', easy: 380, hard: 207 },
] as const

function LearnedTheConverter() {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState<(typeof SYSTEMS)[number]>(SYSTEMS[2])
  const painted = useRef(shown)
  usePlayOnScroll(ref)

  useEffect(() => {
    if (painted.current === shown) return
    painted.current = shown
    const dots = ref.current!.querySelectorAll<SVGCircleElement>('[data-dot]')
    const fill = (dot: unknown) => {
      const { region, index } = (dot as SVGElement).dataset
      const passes = Number(index) < (region === 'easy' ? shown.easy : shown.hard)
      return passes ? (region === 'easy' ? INK : GOLD) : DIM
    }
    if (prefersReducedMotion()) {
      dots.forEach((dot) => dot.setAttribute('fill', fill(dot)))
      return
    }
    const ripple = animate(dots, { fill, duration: 260, ease: 'outQuad', delay: stagger(10, { grid: [30, 20], from: 'first' }) })
    return () => {
      ripple.pause()
    }
  }, [shown])

  const initial = SYSTEMS[2]
  const dot = (region: 'easy' | 'hard', index: number, x0: number, cols: number) => {
    const lit = index < initial[region]
    return (
      <circle
        key={`${region}${index}`}
        data-dot
        data-region={region}
        data-index={index}
        cx={x0 + (index % cols) * 18 + 9}
        cy={40 + Math.floor(index / cols) * 18 + 9}
        r={6}
        fill={lit ? (region === 'easy' ? INK : GOLD) : DIM}
      />
    )
  }

  return (
    <figure ref={ref} className="pl-fig" data-grid="30,20" aria-label="600 fresh shaders, split into the 380 the converter ports and the 220 it fails. The converter and SFT-0 pass exactly the 380 and none of the 220. The base model passes 144 and 24. SFT-B passes 380 and 207.">
      <div className="pl-tabs">
        {SYSTEMS.map((system) => (
          <button key={system.id} type="button" className="pl-tab" data-cuelume-select aria-pressed={shown.id === system.id} onClick={() => setShown(system)}>
            {system.label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 570 404" style={{ maxWidth: 570 }}>
        <text className="hi" x={0} y={22}>
          {shown.easy} / {EASY}
        </text>
        <text x={342} y={22} textAnchor="end">converter ports these</text>
        <text className="hi" x={372} y={22} fill={GOLD}>
          {shown.hard} / {HARD}
        </text>
        <text x={570} y={22} textAnchor="end">it fails these</text>
        {Array.from({ length: EASY }, (_, i) => dot('easy', i, 0, 19))}
        {Array.from({ length: HARD }, (_, i) => dot('hard', i, 372, 11))}
      </svg>
    </figure>
  )
}

const RUNS = ['Base', 'SFT-0', 'SFT-B', 'SFT-B2', 'SFT-C']
const SERIES: { label: string; color: string; values: (number | null)[] }[] = [
  { label: 'fresh', color: 'rgb(255 255 255 / 0.4)', values: [27.3, 63.3, 98.1, 99.3, 99.9] },
  { label: 'new writer', color: INK, values: [59.6, null, 86.7, 78.9, 95.8] },
  { label: 'real shaders', color: GOLD, values: [11.1, 44.4, 59.3, 66.7, 66.7] },
]
const runX = (i: number) => 40 + i * 140
const rateY = (rate: number) => 16 + (100 - rate) * 2.2

function RunHistory() {
  return (
    <Figure label="First-attempt pass rate after each training run, on fresh generator items, the new-writer set and the real shaders. The new-writer set dips from 86.7% to 78.9% at SFT-B2 and recovers to 95.8% at SFT-C.">
      <svg viewBox="0 0 720 270">
        {[0, 50, 100].map((rate) => (
          <g key={rate}>
            <line className="grid" x1={40} x2={600} y1={rateY(rate)} y2={rateY(rate)} />
            <text x={30} y={rateY(rate) + 4} textAnchor="end">{rate}</text>
          </g>
        ))}
        {RUNS.map((run, i) => (
          <text key={run} x={runX(i)} y={262} textAnchor="middle">{run}</text>
        ))}
        {SERIES.map((series) => {
          const points = series.values.flatMap((rate, i) => (rate === null ? [] : [{ x: runX(i), y: rateY(rate), i }]))
          // The new-writer set did not exist when SFT-0 was evaluated, so its line starts at SFT-B.
          const line = points.filter((p) => series.values[1] !== null || p.i >= 2)
          const last = points[points.length - 1]
          return (
            <g key={series.label}>
              <path data-draw fill="none" stroke={series.color} strokeWidth={2} d={`M${line.map((p) => `${p.x} ${p.y}`).join(' L')}`} />
              {points.map((p) => (
                <circle key={p.i} data-dot cx={p.x} cy={p.y} r={4} fill={series.color} />
              ))}
              <text data-in x={612} y={last.y + (series.label === 'new writer' ? 16 : 4)} fill={series.color}>
                {series.label} {series.values[4]}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}

// GRPO pilot: 200 prompts, 8 samples each from SFT-B2.
const GROUPS = { allPass: 147, mixed: 36, allFail: 17 }

function Gate({ y, label, value, gate, gateLabel }: { y: number; label: string; value: number; gate: number; gateLabel: string }) {
  const x = (share: number) => 400 + share * 3.2
  return (
    <g>
      <text data-in x={400} y={y}>{label}</text>
      <text data-in className="hi" x={720} y={y} textAnchor="end">{value}%</text>
      <rect className="track" x={400} y={y + 10} width={320} height={8} rx={2} />
      <rect data-grow x={400} y={y + 10} width={value * 3.2} height={8} rx={2} fill={GOLD} />
      <line data-in className="gate" x1={x(gate)} x2={x(gate)} y1={y + 4} y2={y + 24} />
      <text data-in x={x(gate)} y={y + 40} textAnchor={gate > 50 ? 'end' : 'start'}>{gateLabel}</text>
    </g>
  )
}

function GrpoGate() {
  const kinds = [
    ...Array(GROUPS.allPass).fill(INK),
    ...Array(GROUPS.mixed).fill(GOLD),
    ...Array(GROUPS.allFail).fill(DIM),
  ] as string[]
  return (
    <Figure grid={[25, 8]} label="Of 200 prompt groups, 147 had every sample pass, 17 had every sample fail and 36 were mixed. The sampled pass rate was 87.4% against a gate of at most 85%, and mixed groups were 18% against a gate of at least 30%.">
      <svg viewBox="0 0 720 190">
        {kinds.map((fill, i) => (
          <circle key={i} data-dot cx={(i % 25) * 14 + 7} cy={Math.floor(i / 25) * 14 + 7} r={4.5} fill={fill} />
        ))}
        <circle cx={5} cy={140} r={4.5} fill={INK} />
        <text data-in x={16} y={144}>147 all pass</text>
        <circle cx={125} cy={140} r={4.5} fill={GOLD} />
        <text data-in x={136} y={144}>36 mixed</text>
        <circle cx={222} cy={140} r={4.5} fill={DIM} />
        <text data-in x={233} y={144}>17 all fail</text>
        <Gate y={14} label="sampled pass rate" value={87.4} gate={85} gateLabel="gate: at most 85" />
        <Gate y={96} label="mixed groups" value={18} gate={30} gateLabel="gate: at least 30" />
      </svg>
    </Figure>
  )
}

function TokenBudget() {
  const square = (i: number, x0: number, passes: boolean) => (
    <rect key={`${x0}-${i}`} data-dot className={passes ? undefined : 'miss'} x={x0 + i * 24} y={26} width={18} height={18} rx={3} fill={passes ? GOLD : 'none'} />
  )
  return (
    <Figure label="Of the 27 real shaders, 21 fit the 4,096-token output budget and 17 of those pass at the first attempt. 6 need a longer port, up to 11,444 tokens, and 1 of those passes.">
      <svg viewBox="0 0 720 124">
        <text data-in className="hi" x={0} y={14}>17 of 21 within budget</text>
        <text data-in className="hi" x={528} y={14}>1 of 6 over it</text>
        {Array.from({ length: 21 }, (_, i) => square(i, 0, i < 17))}
        {Array.from({ length: 6 }, (_, i) => square(i, 528, i < 1))}
        <rect className="track" x={0} y={82} width={672} height={6} rx={2} />
        <rect data-grow x={0} y={82} width={240} height={6} rx={2} fill={INK} />
        <line data-in className="gate" x1={240} x2={240} y1={74} y2={96} />
        <text data-in x={240} y={114} textAnchor="middle">output budget 4,096</text>
        <text data-in x={672} y={114} textAnchor="end">longest port 11,444 tokens</text>
      </svg>
    </Figure>
  )
}

const similarityX = (jaccard: number) => 20 + jaccard * 680
const QUANTILES: [string, number][] = [
  ['median', 0.33],
  ['p90', 0.51],
  ['p99', 0.62],
  ['closest 0.74', 0.7359],
]

function Leakage() {
  return (
    <Figure label="Similarity of each training item to its closest eval item: median 0.33, 90th percentile 0.51, 99th percentile 0.62, maximum 0.74. The near-duplicate threshold is 0.8. Twenty planted copies scored 0.98 to 1.0 and were all flagged.">
      <svg viewBox="0 0 720 104">
        <line className="grid" x1={20} x2={700} y1={56} y2={56} />
        <rect data-grow x={20} y={53} width={similarityX(0.7359) - 20} height={6} rx={2} fill="rgb(255 255 255 / 0.3)" />
        {QUANTILES.map(([name, jaccard]) => (
          <g key={name} data-in>
            <line className="gate" x1={similarityX(jaccard)} x2={similarityX(jaccard)} y1={46} y2={66} />
            <text x={similarityX(jaccard)} y={36} textAnchor="middle">{name}</text>
          </g>
        ))}
        <g data-in>
          <line x1={similarityX(0.8)} x2={similarityX(0.8)} y1={36} y2={76} stroke={GOLD} strokeWidth={2} />
          <text x={similarityX(0.8)} y={94} textAnchor="middle" fill={GOLD}>threshold 0.8</text>
        </g>
        <g data-in>
          <rect x={similarityX(0.982)} y={48} width={similarityX(1) - similarityX(0.982)} height={16} rx={2} fill={GOLD} />
          <text x={700} y={36} textAnchor="end" fill={GOLD}>20 planted copies</text>
        </g>
        <text x={20} y={94} textAnchor="middle">0</text>
        <text x={700} y={94} textAnchor="middle">1</text>
      </svg>
    </Figure>
  )
}

const FIGURES: Record<string, () => ReactNode> = {
  pipeline: Pipeline,
  grader: Grader,
  'learned-the-converter': LearnedTheConverter,
  'run-history': RunHistory,
  'grpo-gate': GrpoGate,
  'token-budget': TokenBudget,
  leakage: Leakage,
}

export function PostluminalFigure({ name }: { name: string }) {
  const Chosen = FIGURES[name]
  return Chosen ? <Chosen /> : null
}
