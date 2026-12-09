import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'
import { createTimeline, type Timeline } from 'animejs'
import { useAutoplay } from './spatial/kit'
import './vibe-figures.css'

// Figures for the vibe research post. Each one renders its finished state, which is what the server,
// a reader without JS and a reader with reduced motion see; the timelines only animate towards it.

// Builds the figure's timeline once motion is allowed, and plays it only while useAutoplay says the
// figure is on screen. The owner wants figures to loop with no pause control and no hover hold.
// revert() puts the finished state back.
function useLoop(ref: RefObject<HTMLElement | null>, build: (root: HTMLElement) => Timeline) {
  const { motion, running } = useAutoplay(ref)
  const timeline = useRef<Timeline | null>(null)
  useEffect(() => {
    if (!motion) return
    const t = build(ref.current!)
    timeline.current = t
    return () => {
      t.revert()
      timeline.current = null
    }
  }, [motion, ref, build])
  useEffect(() => {
    const t = timeline.current
    if (!t) return
    if (running) t.play()
    else t.pause()
    // build is a dependency so a rebuilt timeline (hot reload) gets played too.
  }, [running, motion, build])
}

// Minutes. Setup times are the ones in the post: mine, and the fast end of what other people told me.
const SPAN = 45
const SETUPS = [
  { who: 'My setup', setup: 40, run: 5 },
  { who: 'The fastest I heard of', setup: 5, run: 5 },
]

function buildSetup(root: HTMLElement) {
  const clock = { t: 0 }
  const counter = root.querySelector<HTMLElement>('[data-clock]')!
  const show = () => {
    root.style.setProperty('--t', clock.t.toFixed(2))
    counter.textContent = `${Math.floor(clock.t)} min`
  }
  return createTimeline({ loop: true, autoplay: false })
    .add(clock, { t: [0, SPAN], duration: 6000, ease: 'linear', onUpdate: show })
    .add(clock, { t: SPAN, duration: 2200, onUpdate: show })
}

export function SetupTime() {
  const ref = useRef<HTMLDivElement>(null)
  useLoop(ref, buildSetup)
  return (
    <div ref={ref} className="vf-setup" style={{ '--t': SPAN } as CSSProperties}>
      <div className="vf-setup-head">
        <span>
          elapsed <b data-clock>{SPAN} min</b>
        </span>
      </div>
      {SETUPS.map(({ who, setup, run }) => (
        <div key={who} className="vf-setup-row" role="img" aria-label={`${who}: ${setup} minutes of setup, then a ${run} minute run`}>
          <span className="vf-setup-who">
            {who}
            <small>
              {setup} min setup, {run} min run
            </small>
          </span>
          <div className="vf-track">
            <div className="vf-track-fill">
              <div className="vf-seg vf-seg-setup" style={{ width: `${(setup / SPAN) * 100}%` }}>
                {setup >= 15 && <span>setup</span>}
              </div>
              <div className="vf-seg vf-seg-run" style={{ width: `${(run / SPAN) * 100}%` }}>
                <span>run</span>
              </div>
            </div>
            <i className="vf-playhead" />
          </div>
        </div>
      ))}
      <div className="vf-axis" aria-hidden="true">
        {[0, 15, 30, 45].map((m) => (
          <span key={m} style={{ left: `${(m / SPAN) * 100}%` }}>
            {m}
          </span>
        ))}
      </div>
      <div className="eg-legend">
        <span>
          <i className="eg-sw vf-sw-setup" /> getting the machine ready
        </span>
        <span>
          <i className="eg-sw vf-sw-run" /> the 5 minute experiment
        </span>
      </div>
    </div>
  )
}

// Each station lights at `at` ms into the loop. The committee's gaps stand for months and the eval's
// for seconds; the loop is not to scale, the lane notes give the real durations.
const LANES = [
  {
    name: 'Grant committee',
    note: 'months, no reasons given',
    stations: [
      { text: 'Proposal', at: 0 },
      { text: 'Who are you?', at: 1300 },
      { text: 'Reviewers', at: 2600 },
      { text: 'No.', at: 3900, end: 'no' },
    ],
  },
  {
    name: 'Eval',
    note: 'minutes, every check shown',
    stations: [
      { text: 'Run', at: 0 },
      { text: 'Numbers sourced', at: 250 },
      { text: 'Rule set first', at: 500 },
      { text: 'Papers read', at: 750 },
      { text: 'Supported', at: 1000, end: 'yes' },
    ],
  },
] as const

function buildGates(root: HTMLElement) {
  const t = createTimeline({ loop: true, autoplay: false })
  root.querySelectorAll<HTMLElement>('[data-at]').forEach((el) => {
    t.add(el, { opacity: [0.18, 1], scale: [0.94, 1], duration: 380, ease: 'outCubic' }, Number(el.dataset.at))
  })
  // Hold the finished lanes before the loop dims them again.
  return t.add({ duration: 2400 }, 4300)
}

export function Gates() {
  const ref = useRef<HTMLDivElement>(null)
  useLoop(ref, buildGates)
  return (
    <div ref={ref} className="vf-gates">
      {LANES.map((lane) => (
        <div key={lane.name} className="vf-lane">
          <div className="vf-lane-head">
            <b>{lane.name}</b>
            <span>{lane.note}</span>
          </div>
          <ol className="vf-stations">
            {lane.stations.map((s) => (
              <li key={s.text} data-at={s.at} data-end={'end' in s ? s.end : undefined}>
                <span className="vf-box">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  )
}

// The drawing, in viewBox units (520 x 280). Each number leaves the report as a token, stops at
// the gate, which looks it up in the run records below, then lands in published or refused.
// One token moves at a time.
const GATE = { x: 245, y: 95 }
const TOKENS = [
  { label: '0.25–0.4', caption: 'friction range', from: { x: 87, y: 100 }, to: { x: 418, y: 78 }, ok: true },
  { label: '0.38 vs 0.41', caption: 'mean return', from: { x: 87, y: 150 }, to: { x: 418, y: 122 }, ok: true },
  { label: 'about 6%', caption: 'the gap, in chat', from: { x: 87, y: 200 }, to: { x: 418, y: 222 }, ok: false },
]
const TURN = 2300

function buildProvenance(root: HTMLElement) {
  const all = (sel: string) => [...root.querySelectorAll<SVGElement>(sel)]
  const tokens = all('[data-token]')
  const t = createTimeline({ loop: true, autoplay: false })
    .set(tokens, { opacity: 0 }, 0)
    .set(all('[data-status]'), { opacity: 0 }, 0)
    .set(all('[data-lookup]'), { opacity: 0, strokeDashoffset: 1 }, 0)
  TOKENS.forEach(({ from, to }, i) => {
    const at = i * TURN
    const [tok, status, lookup, flash] = [tokens[i], all('[data-status]')[i], all('[data-lookup]')[i], all('[data-flash]')[i]]
    t.add(tok, { opacity: [0, 1], translateX: [from.x - to.x, from.x - to.x], translateY: [from.y - to.y, from.y - to.y], duration: 150 }, at)
      .add(tok, { translateX: GATE.x - to.x, translateY: GATE.y - to.y, duration: 700, ease: 'inOutCubic' }, at + 150)
      .add(lookup, { opacity: [1, 1], strokeDashoffset: [1, 0], duration: 400, ease: 'outQuad' }, at + 900)
      .add(flash, { opacity: [0, 1, 0], duration: 600 }, at + 1250)
      .add(lookup, { opacity: 0, duration: 300 }, at + 1650)
      .add(tok, { translateX: 0, translateY: 0, duration: 650, ease: 'outCubic' }, at + 1500)
      .add(status, { opacity: [0, 1], duration: 250 }, at + 2100)
  })
  // Hold the sorted result, then clear it so the next lap starts from an empty board.
  return t.add(tokens, { opacity: 0, duration: 400 }, TOKENS.length * TURN + 1800)
}

export function Provenance() {
  const ref = useRef<HTMLDivElement>(null)
  useLoop(ref, buildProvenance)
  return (
    <div ref={ref} className="vf-prov">
      <svg
        viewBox="0 0 520 280"
        role="img"
        aria-label="The Hopper report's three numbers go through the gate one at a time. 0.25–0.4 and 0.38 vs 0.41 trace back to the run records and are published. 'about 6%' has no source in the run records and is refused."
      >
        <rect className="vf-p-card" x="12" y="24" width="150" height="232" rx="6" />
        <text className="vf-p-head" x="24" y="48">
          report.md
        </text>
        {TOKENS.map((k) => (
          <g key={k.label}>
            <text className="vf-p-cap" x="24" y={k.from.y - 20}>
              {k.caption}
            </text>
            <rect className={k.ok ? 'vf-p-chip' : 'vf-p-chip vf-p-bad'} x="24" y={k.from.y - 14} width="126" height="28" rx="4" />
            <text className="vf-p-num" x="34" y={k.from.y + 5}>
              {k.label}
            </text>
          </g>
        ))}

        <text className="vf-p-head" x={GATE.x} y="32" textAnchor="middle">
          gate
        </text>
        <rect className="vf-p-gate" x={GATE.x - 10} y="40" width="20" height="110" rx="3" />

        {TOKENS.map((k) => (
          <line key={k.label} data-lookup className={k.ok ? 'vf-p-look' : 'vf-p-look vf-p-miss'} x1={GATE.x} y1="150" x2={GATE.x} y2="200" pathLength={1} opacity="0" />
        ))}
        <rect className="vf-p-card" x="185" y="200" width="120" height="56" rx="6" />
        {TOKENS.map((k) => (
          <rect key={k.label} data-flash className={k.ok ? 'vf-p-flash' : 'vf-p-flash vf-p-miss'} x="185" y="200" width="120" height="56" rx="6" opacity="0" />
        ))}
        <text className="vf-p-head" x="245" y="222" textAnchor="middle">
          run records
        </text>
        <text className="vf-p-cap" x="245" y="238" textAnchor="middle">
          config · metrics
        </text>
        <text className="vf-p-cap" x="245" y="251" textAnchor="middle">
          jobs · commands
        </text>

        <rect className="vf-p-card" x="322" y="24" width="192" height="132" rx="6" />
        <text className="vf-p-head" x="334" y="48">
          published
        </text>
        <rect className="vf-p-card" x="322" y="172" width="192" height="84" rx="6" />
        <text className="vf-p-head" x="334" y="196">
          refused
        </text>

        {TOKENS.map((k) => (
          <g key={k.label} transform={`translate(${k.to.x} ${k.to.y})`}>
            <g data-token>
              <rect className={k.ok ? 'vf-p-tok' : 'vf-p-tok vf-p-bad'} x="-88" y="-14" width="176" height="28" rx="14" />
              <text className="vf-p-num" x="-76" y="5">
                {k.label}
              </text>
              <text data-status className={k.ok ? 'vf-p-status' : 'vf-p-status vf-p-miss'} x="78" y="5" textAnchor="end">
                {k.ok ? 'sourced' : 'no source'}
              </text>
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}
