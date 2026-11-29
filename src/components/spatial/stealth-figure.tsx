import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ComponentType, type RefObject } from 'react'
import { createTimeline } from 'animejs'
import { prefersReducedMotion } from '../../lib/motion'
import { Fig, iso, pace } from './kit'
// For .sp-fit, the container the state machine's placement queries.
import './problems.css'
import './stealth.css'

// three.js loads only when the figure mounts in a browser.
const StealthScene = lazy(() => import('./stealth-scene'))

// The level, in floor tiles. Rooms are [x0, y0, x1, y1]: the three in a row run along x, and the
// vault hangs off the guard room on its far side. stealth-scene.tsx builds the 3D from these.
export type Pt = [number, number]
export type Rect = [number, number, number, number]
export const WALL = { thick: 0.14, tall: 1.1 }
export const SLAB = 0.2
const T = WALL.thick
// Each floor reaches under the walls that stand on it.
export const ROOMS: Rect[] = [
  [-T, -T, 3, 4],
  [3, -T, 10, 3],
  [10, 0, 14, 4],
  [10, -3 - T, 14, 0],
]
export const CORRIDOR: Rect = [3, 0, 10, 3]
// The walls on the viewer's side are left out, so nothing stands in front of a floor. The gaps are
// the doors: two on the route's line through the corridor, one into the vault.
export const WALLS: Rect[] = [
  [10, -3 - T, 14, -3],
  [10, -3, 10 + T, -T],
  [-T, -T, 10, 0],
  [10, -T, 11.5, 0],
  [12.5, -T, 14, 0],
  [-T, 0, 0, 4],
  [3 - T, 0, 3, 0.35],
  [3 - T, 1.35, 3, 4],
  [10, 0, 10 + T, 0.35],
  [10, 1.35, 10 + T, 4],
]
const LANE = 0.85
export const ROUTE: Pt[] = [[0.9, 2.7], [2.3, LANE], [11.3, LANE], [12, 0.1], [12, -2.2]]
const LEGS = ROUTE.slice(1).map(([x, y], i) => Math.hypot(x - ROUTE[i][0], y - ROUTE[i][1]))
const LENGTH = LEGS.reduce((a, b) => a + b)
export function along(distance: number): Pt {
  let left = distance
  for (const [i, leg] of LEGS.entries()) {
    if (left <= leg || i === LEGS.length - 1) {
      const k = Math.min(1, left / leg)
      return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * k, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * k]
    }
    left -= leg
  }
  return ROUTE[0]
}
export const TORCH: Pt = [6.5, 0]
export const GUARD: Pt = [8.9, 1.9]
export const CONE = { half: 27, reach: 3.6 }
// Where the guard looks, in degrees on the floor from +x: at the near wall, his back to the route,
// then down the corridor at the lit stretch.
const LOOK = { away: 122, found: 206 }
// How far along the route the player gets: into the torchlight, inside the cone.
const CAUGHT = LEGS[0] + 6.9 - ROUTE[1][0]
export const BACKUP: Pt[] = [[11, LANE], [12, -1.5]]
export const PATROL: Pt[] = [[11.1, 2.3], [13.2, 2.3], [13.2, 3.4], [11.1, 3.4]]
export const LAMPS = [[13.3, -T / 2], [12.6, -3 - T / 2]] satisfies Pt[]

// The part of the isometric plane the canvas shows, in kit.tsx's iso() at unit 1. The camera in
// stealth-scene.tsx frames exactly this, so an HTML label placed with `place` sits on its 3D point.
export const FRAME = { x: -3.75, y: -1.5, w: 18.75, h: 10.9 }
const place = (x: number, y: number, z = 0): CSSProperties => {
  const [sx, sy] = iso(x, y, z, 1)
  return { left: `${(((sx - FRAME.x) / FRAME.w) * 100).toFixed(2)}%`, top: `${(((sy - FRAME.y) / FRAME.h) * 100).toFixed(2)}%` }
}

// The numbers the scene is a function of. anime.js moves only these, so a beat's still and the last
// frame of its motion are the same render, and reduced motion is that render with no tween.
export type Stage = { walk: number; player: number; torch: number; light: number; look: number; fsm: number; alarm: number; backup: number }
const START: Stage = { walk: 0, player: 1, torch: 0, light: 0, look: LOOK.away, fsm: 0, alarm: 0, backup: 0 }
// A move is [what, to, start ms, duration ms, ease].
type Move = [keyof Stage, number, number, number, string?]
const STEPS: { label: string; moves: Move[] }[] = [
  { label: 'a stealth route through the shadow strip', moves: [['walk', LENGTH, 300, 3000, 'inOutSine']] },
  {
    label: 'an art note: add a torch so the corridor reads on screen',
    moves: [
      ['player', 0, 0, 300],
      ['torch', 1, 350, 650, 'outBack(2.5)'],
      ['light', 0.25, 750, 900, 'outCubic'],
    ],
  },
  { label: 'the light wipes out the shadow strip', moves: [['light', 1, 200, 1500, 'inOutCubic']] },
  { label: 'the guard only spots you when lit: now his sight cone covers the route', moves: [['look', LOOK.found, 200, 1700, 'inOutCubic']] },
  {
    label: 'the guard goes patrol → suspicious → alert',
    moves: [
      // The player is invisible while it is put back at the start.
      ['walk', 0, 0, 1],
      ['player', 1, 50, 300],
      ['walk', CAUGHT, 300, 1400, 'inOutSine'],
      ['fsm', 1, 1850, 500, 'inOutQuad'],
      ['fsm', 2, 3000, 500, 'inOutQuad'],
    ],
  },
  {
    label: 'alert is wired to the guard room and the vault: reinforcements, two rooms away',
    moves: [
      ['alarm', 1, 200, 900, 'inOutQuad'],
      ['backup', 1, 1000, 600, 'outBack(2)'],
    ],
  },
]
const LABELS = STEPS.map((step) => step.label)
const REST = STEPS.length - 1
const HOLD = pace(LABELS).map((read, i) => Math.max(read, ...STEPS[i].moves.map(([, , start, ms]) => start + ms + (i === REST ? 2600 : 1300))))

const settle = (beat: number) => STEPS.slice(0, beat + 1).reduce<Stage>((stage, step) => step.moves.reduce((s, [key, to]) => ({ ...s, [key]: to }), stage), START)

// Fig marks the figure data-paused for its pause button, keyboard focus and being off screen.
// Reduced motion counts as stopped too: Fig never sets the attribute then.
function useStopped(root: RefObject<Element | null>) {
  const [stopped, setStopped] = useState(true)
  useEffect(() => {
    const fig = root.current!.closest('.sp-fig')!
    const read = () => setStopped(prefersReducedMotion() || fig.hasAttribute('data-paused'))
    read()
    const watch = new MutationObserver(read)
    watch.observe(fig, { attributes: true, attributeFilter: ['data-paused'] })
    return () => watch.disconnect()
  }, [root])
  return stopped
}

function useStage(beat: number, stopped: boolean) {
  const [stage, setStage] = useState(() => settle(beat))
  const last = useRef(beat)
  const halt = useRef(stopped)
  const timeline = useRef<ReturnType<typeof createTimeline> | null>(null)

  useEffect(() => {
    halt.current = stopped
    if (stopped) timeline.current?.pause()
    else timeline.current?.play()
  }, [stopped])

  useEffect(() => {
    if (last.current === beat) return
    last.current = beat
    if (prefersReducedMotion()) return setStage(settle(beat))
    // Every beat starts from the one before it as settled, whatever a cut-short tween left behind.
    const live = settle(beat - 1)
    const show = () => setStage({ ...live })
    show()
    const tl = createTimeline({ autoplay: false, onUpdate: show })
    const from = { ...live }
    for (const [key, to, start, duration, ease = 'outQuad'] of STEPS[beat].moves) {
      tl.add(live, { [key]: [from[key], to], duration, ease }, start)
      from[key] = to
    }
    timeline.current = tl
    if (!halt.current) tl.play()
    return () => {
      tl.cancel()
      timeline.current = null
    }
  }, [beat])

  return stage
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))

const STATES = [
  { name: 'patrol', x: 4, w: 84 },
  { name: 'suspicious', x: 136, w: 100 },
  { name: 'alert', x: 284, w: 84 },
]
const CAUSES = ['motion in light', 'confirmed']

function Machine({ fsm, alarm }: { fsm: number; alarm: number }) {
  return (
    <svg viewBox="0 0 372 116" aria-hidden="true">
      <text x="4" y="13">
        <tspan className="sp-strong">corridor guard</tspan>
        <tspan className="sp-soft"> · state machine</tspan>
      </text>
      {CAUSES.map((cause, i) => {
        const [x0, x1] = [STATES[i].x + STATES[i].w, STATES[i + 1].x]
        const taken = fsm >= i + 1
        return (
          <g key={cause}>
            <path className={`sp-line ${taken ? 'sp-heavy' : ''}`} d={`M${x0 + 3},62 H${x1 - 3} m-5,-4 l5,4 l-5,4`} />
            <text x={(x0 + x1) / 2} y="35" textAnchor="middle" className={taken ? 'sp-strong' : 'sp-soft'}>
              {cause}
            </text>
            {fsm > i && fsm < i + 1 && <circle className="sl-hop" cx={x0 + (x1 - x0) * (fsm - i)} cy="62" r="4.5" />}
          </g>
        )
      })}
      {STATES.map(({ name, x, w }, i) => {
        const on = clamp(1 - Math.abs(fsm - i))
        return (
          <g key={name}>
            <rect className="sp-box" x={x} y="44" width={w} height="36" rx="6" />
            <rect className="sp-box sp-tint-a sp-heavy" x={x} y="44" width={w} height="36" rx="6" opacity={on} />
            <text x={x + w / 2} y="66" textAnchor="middle" className={on > 0.5 ? 'sp-strong' : undefined}>
              {name}
            </text>
          </g>
        )
      })}
      <path className={`sp-line ${alarm > 0 ? 'sp-heavy' : ''}`} d="M326,82 V96 m-4,-5 l4,5 l4,-5" />
      <text x="368" y="111" textAnchor="end" className={alarm > 0 ? 'sp-strong' : 'sp-soft'}>
        alarm: guard room + vault
      </text>
    </svg>
  )
}

const LABEL =
  'An isometric stealth level in 3D: an entry hall, a long corridor and a guard room in a row, with a vault beside the guard room. A dashed sneaking route runs along a strip of shadow under the corridor’s back wall, past a guard who is looking the other way, through the guard room and into the vault. An artist adds a torch on that wall. Its light fills the middle of the shadow strip. The guard turns and his sight cone now lies over the lit stretch of the route, where the player is caught. A state machine for the guard steps from patrol, on motion in light, to suspicious, and once confirmed to alert. Alert sends an alarm along two wires to the guard room and the vault, where reinforcements now stand on the route.'

function StealthLight() {
  return (
    <Fig
      id="stealth-light"
      labels={LABELS}
      rest={REST}
      ms={HOLD}
      caption="The torch was an art change in one room. What it broke is two rooms away, and it got there through what the guard can see and what his alarm is wired to."
    >
      {(beat) => <StealthStage beat={beat} />}
    </Fig>
  )
}

function StealthStage({ beat }: { beat: number }) {
  const root = useRef<HTMLDivElement>(null)
  const stopped = useStopped(root)
  const s = useStage(beat, stopped)
  // The scene is WebGL, so there is nothing to draw until the page is in a browser.
  const [live, setLive] = useState(false)
  useEffect(() => setLive(true), [])
  const raised = s.backup > 0.5
  const alert = s.fsm >= 1.5

  return (
    <div ref={root} className="sl sp-fit" role="img" aria-label={LABEL}>
      <div className="sl-view" style={{ aspectRatio: `${FRAME.w} / ${FRAME.h}` }}>
        {live && (
          <Suspense fallback={null}>
            <StealthScene s={s} running={!stopped} />
          </Suspense>
        )}
        <span className="sl-tag" style={place(0.9, 4, -SLAB)} data-at="below">
          entry
        </span>
        <span className="sl-tag" style={place(3.5, -T, WALL.tall)} data-at="above">
          corridor
        </span>
        <span className="sl-tag" style={place(14, 3.3, 0)} data-at="right" data-on={raised ? '' : undefined}>
          guard room
        </span>
        <span className="sl-tag" style={place(10.4, -3 - T, WALL.tall)} data-at="above" data-on={raised ? '' : undefined}>
          vault
        </span>
        <span className="sl-tag" style={{ ...place(TORCH[0], 0.15, 1.3), opacity: clamp(s.torch * 2) }} data-at="beside" data-on="">
          new torch
        </span>
        <span className="sl-mark" style={{ ...place(...GUARD, 1), opacity: clamp(s.fsm * 2), scale: 1 + 0.3 * Math.sin(Math.PI * (s.fsm % 1)) }} data-alert={alert ? '' : undefined}>
          {alert ? '!' : '?'}
        </span>
      </div>
      <div className="sl-fsm sp-panel" data-live={beat >= 4 ? '' : undefined}>
        <Machine fsm={s.fsm} alarm={s.alarm} />
      </div>
    </div>
  )
}

export const STEALTH_FIGURES: Record<string, ComponentType> = { 'stealth-light': StealthLight }
