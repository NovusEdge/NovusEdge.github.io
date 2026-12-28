import { useEffect, useRef, useState } from 'react'
import { play } from 'cuelume'
import { prefersReducedMotion } from '../lib/motion'

type Outcome = { passed: true } | { passed: false; reason: string }

export type ShaderPair = {
  id: string
  title: string
  credit: { author: string; license: string; href: string }
  base: Outcome
  port: Outcome
}

export const SHADER_PAIRS: ShaderPair[] = [
  {
    id: 'r-radiant-aurora-curtain',
    title: 'Aurora Curtain',
    credit: {
      author: 'Paul Bakaus',
      license: 'MIT',
      href: 'https://github.com/pbakaus/radiant/blob/59e9f48c0ad9a3db2fbeb8898b4390d5a1eabb40/static/aurora-curtain.html',
    },
    base: { passed: false, reason: "unknown identifier 'SCREEN_SIZE'" },
    port: { passed: true },
  },
  {
    id: 'r-radiant-magnetic-field',
    title: 'Magnetic Field',
    credit: {
      author: 'Paul Bakaus',
      license: 'MIT',
      href: 'https://github.com/pbakaus/radiant/blob/59e9f48c0ad9a3db2fbeb8898b4390d5a1eabb40/static/magnetic-field.html',
    },
    base: { passed: false, reason: "unknown identifier 'iMouse'" },
    port: { passed: true },
  },
  {
    id: 'r-paper-swirl',
    title: 'Swirl',
    credit: {
      author: 'Paper',
      license: 'Apache-2.0',
      href: 'https://github.com/paper-design/shaders/blob/0b37965274993bdc37217cdb70bbbed6360a3b40/packages/shaders/src/shaders/swirl.ts',
    },
    base: { passed: false, reason: 'invalid arguments for mat2' },
    port: { passed: true },
  },
  {
    id: 'r-rk-loading-circle',
    title: 'Loading Circle',
    credit: {
      author: 'Robert Kossessa',
      license: 'MIT',
      href: 'https://github.com/Robert-K/ShaderEditor-examples/blob/daa9a2b87e124aa958d7b0d82a6f48aefdd9b1e0/Shaders/Loading%20Circle.glsl',
    },
    base: { passed: false, reason: "unknown identifier 'RADIUS'" },
    port: { passed: true },
  },
  {
    id: 'r-radiant-neon-drive',
    title: 'Neon Drive',
    credit: {
      author: 'Paul Bakaus',
      license: 'MIT',
      href: 'https://github.com/pbakaus/radiant/blob/59e9f48c0ad9a3db2fbeb8898b4390d5a1eabb40/static/neon-drive.html',
    },
    base: { passed: false, reason: 'pixels do not match' },
    port: { passed: false, reason: "unknown identifier 'iMouse'" },
  },
]

// Each clip is three 16:9 panels in a row: the original, the base model's port, Postluminal's port.
// object-position picks one panel out of the strip.
const PANEL = { original: '0% 50%', base: '50% 50%', port: '100% 50%' } as const
const SIDE_LABEL = { port: 'Postluminal', base: 'Ministral 3 8B' } as const
const src = (id: string, ext: string) => `/assets/portfolio/postluminal/${id}.${ext}`

export function Panel({ id, panel, videoRef }: { id: string; panel: keyof typeof PANEL; videoRef?: React.Ref<HTMLVideoElement> }) {
  return (
    <video
      ref={videoRef}
      key={id}
      muted
      loop
      playsInline
      preload="metadata"
      controls={prefersReducedMotion()}
      style={{ objectPosition: PANEL[panel] }}
    >
      <source src={src(id, 'webm')} type="video/webm" />
      <source src={src(id, 'mp4')} type="video/mp4" />
    </video>
  )
}

// Styled by the .pl-* rules in routes/portfolio/postluminal.css, so it renders inside a .pl page.
export function ShaderWipe({ ids }: { ids?: string[] }) {
  const pairs = ids ? SHADER_PAIRS.filter((p) => ids.includes(p.id)) : SHADER_PAIRS
  const [index, setIndex] = useState(0)
  const [split, setSplit] = useState(50)
  const [right, setRight] = useState<'port' | 'base'>('port')
  const under = useRef<HTMLVideoElement>(null)
  const over = useRef<HTMLVideoElement>(null)
  const pair = pairs[index]
  const outcome = pair[right]

  // The result of the pair just chosen, a beat after the click's own sound.
  const heard = useRef(`${index}${right}`)
  useEffect(() => {
    if (heard.current === `${index}${right}`) return
    heard.current = `${index}${right}`
    const timer = setTimeout(() => play(outcome.passed ? 'success' : 'error', { emphasis: 'subtle' }), 220)
    return () => clearTimeout(timer)
  }, [index, right, outcome.passed])

  // Two decoders of one file drift apart; the wipe only reads as a diff while both show the same frame.
  useEffect(() => {
    const lead = under.current
    const follow = over.current
    if (!lead || !follow) return
    // A seek costs a decode, so only a drift the eye can see is corrected.
    const sync = () => {
      if (Math.abs(follow.currentTime - lead.currentTime) > 0.15) follow.currentTime = lead.currentTime
    }
    lead.addEventListener('timeupdate', sync)

    // Each clip is 2904 px wide and decoded twice; off screen that is pure cost.
    const watcher = new IntersectionObserver(([entry]) => {
      for (const video of [lead, follow]) {
        if (entry.isIntersecting && !prefersReducedMotion()) void video.play().catch(() => {})
        else video.pause()
      }
    })
    watcher.observe(lead)
    return () => {
      lead.removeEventListener('timeupdate', sync)
      watcher.disconnect()
    }
  }, [pair.id])

  return (
    <figure className="pl-wipe">
      <div className="pl-wipe-top">
        <div className="pl-tabs">
          {pairs.length > 1 &&
            pairs.map((p, i) => (
              <button key={p.id} type="button" className="pl-tab" data-cuelume-select aria-pressed={i === index} onClick={() => setIndex(i)}>
                {p.title}
              </button>
            ))}
        </div>
        <div className="pl-switch">
          {(['port', 'base'] as const).map((side) => (
            <button key={side} type="button" className="pl-tab" data-cuelume-toggle aria-pressed={right === side} onClick={() => setRight(side)}>
              {SIDE_LABEL[side]}
            </button>
          ))}
        </div>
      </div>

      <div className="pl-frame">
        <Panel id={pair.id} panel={right} videoRef={under} />
        <div className="pl-over" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <Panel id={pair.id} panel="original" videoRef={over} />
        </div>
        <div aria-hidden className="pl-seam" style={{ left: `${split}%` }}>
          <span>
            <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 3.5 1.5 7 5 10.5M9 3.5 12.5 7 9 10.5" />
            </svg>
          </span>
        </div>
        <span className="pl-side pl-side-left">Shadertoy</span>
        <span className="pl-side pl-side-right">{SIDE_LABEL[right]}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="wipe between the original and the port"
          className="pl-range"
        />
      </div>

      <figcaption className="pl-wipe-bar">
        <span className="pl-verdict" data-pass={outcome.passed}>
          <i aria-hidden="true" />
          {outcome.passed ? 'Pass' : `Fail: ${outcome.reason}`}
        </span>
        <a className="pl-credit" href={pair.credit.href} target="_blank" rel="noreferrer">
          {pair.title} by {pair.credit.author}, {pair.credit.license}
        </a>
      </figcaption>
    </figure>
  )
}
