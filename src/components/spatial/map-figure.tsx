import { useEffect, useReducer, useRef } from 'react'
import { createTimeline } from 'animejs'
import { prefersReducedMotion } from '../../lib/motion'
import { Fig, pace, playWhileRunning } from './kit'
import './map.css'

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from))

type Pt = [number, number]
type Region = 'lower' | 'upper' | 'arena' | 'town'
type Id = 'start' | 'platform' | 'ledge' | 'boss' | 'gate' | 'jump' | 'npc' | 'flag'
type Layer = 'where' | 'carry' | 'trigger' | 'reach'
type Source = 'wired' | 'derived' | 'proposed'

// The sequence-break metroidvania drawn as the data structure: 360 units wide, a region per box.
// `card` is what a cold region is cut down to. The lower caves hold the edit, so they have none.
const REGIONS: Record<Region, { name: string; box: [number, number, number, number]; card?: string[] }> = {
  upper: { name: 'upper caves', box: [8, 8, 168, 112], card: ['14 objects, 2 enemies', 'needs double_jump', 'exits: boss arena, town'] },
  town: { name: 'town', box: [184, 8, 168, 112], card: ['22 objects, 1 NPC', 'exits: upper caves'] },
  lower: { name: 'lower caves', box: [8, 128, 168, 180] },
  arena: { name: 'boss arena', box: [184, 128, 168, 180], card: ['9 objects, 1 boss', 'holds double_jump', 'exits: lower caves'] },
}
// `chip` is the attribute a node carries for the layers: a material, a tag, or a state machine's
// current state, which is marked with the ⇄ glyph.
const NODES: Record<Id, { at: Pt; region: Region; name: string; chip: string }> = {
  start: { at: [48, 284], region: 'lower', name: 'start', chip: 'spawn' },
  platform: { at: [92, 206], region: 'lower', name: 'platform', chip: 'wood' },
  ledge: { at: [92, 62], region: 'upper', name: 'ledge', chip: 'needs double_jump' },
  boss: { at: [228, 190], region: 'arena', name: 'boss', chip: '⇄ alive' },
  gate: { at: [314, 190], region: 'arena', name: 'gate', chip: '⇄ locked' },
  jump: { at: [268, 268], region: 'arena', name: 'double jump', chip: 'ability' },
  npc: { at: [226, 62], region: 'town', name: 'NPC', chip: '⇄ waiting' },
  flag: { at: [314, 62], region: 'town', name: 'flag', chip: 'false' },
}
const IDS = Object.keys(NODES) as Id[]
const LAYERS: Record<Layer, string> = { where: 'where things are', carry: 'what pushes or carries what', trigger: 'what triggers what', reach: 'where the player can get to' }
const SOURCES: Record<Source, string> = { wired: 'wired: read from the scene file', derived: 'derived: from rules and positions', proposed: 'proposed: by the model, unchecked' }
// `bend` bows an edge sideways, so two edges between the same pair do not lie on each other.
// The `fresh` edge is the one the edit creates.
const EDGES: { a: Id; b: Id; layer: Layer; from: Source; bend?: number; fresh?: boolean }[] = [
  { a: 'platform', b: 'ledge', layer: 'where', from: 'derived', bend: 16 },
  { a: 'boss', b: 'gate', layer: 'where', from: 'derived', bend: -14 },
  { a: 'platform', b: 'start', layer: 'carry', from: 'derived', bend: 14 },
  { a: 'boss', b: 'flag', layer: 'trigger', from: 'wired' },
  { a: 'flag', b: 'gate', layer: 'trigger', from: 'wired' },
  { a: 'flag', b: 'npc', layer: 'trigger', from: 'wired' },
  { a: 'start', b: 'platform', layer: 'reach', from: 'derived', bend: 14 },
  { a: 'start', b: 'boss', layer: 'reach', from: 'derived' },
  { a: 'boss', b: 'gate', layer: 'reach', from: 'derived', bend: 14 },
  { a: 'jump', b: 'ledge', layer: 'reach', from: 'proposed' },
  { a: 'platform', b: 'ledge', layer: 'reach', from: 'derived', bend: -16, fresh: true },
]
const CHECKS = ['nothing tagged double_jump is reachable without it', 'a route to the vault where no guard leaves patrol', 'every state handles every event']
const ROUTE = 'route: start → lower caves → platform → ledge → upper caves'

// Every number the drawing depends on, 0 to 1. A beat names the ones it moves and when, in ms; the
// state a beat rests in is every earlier beat's values applied in order.
const ZERO = { where: 0, carry: 0, trigger: 0, reach: 0, prov: 0, upper: 0, arena: 0, town: 0, hot: 0, wire: 0, checks: 0, route: 0 }
type State = typeof ZERO
const BEATS: { label: string; to: [keyof State, number, number][] }[] = [
  { label: 'objects, and the regions they sit in', to: (Object.keys(ZERO) as (keyof State)[]).map((key) => [key, 0, 0]) },
  { label: 'typed edges, one colour per layer', to: [['where', 1, 0], ['carry', 1, 350], ['trigger', 1, 700], ['reach', 1, 1050]] },
  { label: 'where each edge came from: wired, derived or proposed', to: [['prov', 1, 0]] },
  { label: 'cold regions fold into summaries', to: [['upper', 1, 0], ['arena', 1, 200], ['town', 1, 400]] },
  { label: 'the edit: the platform moves half a tile, and heat spreads along its edges', to: [['hot', 1, 0], ['wire', 1, 600], ['upper', 0, 1000]] },
  { label: 'checks run on the hot part: one fails, and comes back with the route', to: [['checks', 1, 0], ['route', 1, 500]] },
]
const LABELS = BEATS.map((b) => b.label)
const REST = BEATS.length - 1
const settle = (beat: number) => BEATS.slice(0, beat + 1).reduce((state, b) => Object.assign(state, Object.fromEntries(b.to)), { ...ZERO })

function useNumbers(beat: number) {
  const root = useRef<HTMLDivElement>(null)
  const state = useRef(settle(beat))
  const shown = useRef(beat)
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    if (shown.current === beat) return
    state.current = settle(prefersReducedMotion() ? beat : shown.current)
    shown.current = beat
    if (prefersReducedMotion()) return redraw()
    const tl = createTimeline({ onUpdate: redraw, defaults: { duration: 750, ease: 'inOutCubic' } })
    for (const [key, value, at] of BEATS[beat].to) tl.add(state.current, { [key]: value }, at)
    return playWhileRunning(root.current!, [tl])
  }, [beat])
  return { root, s: state.current }
}

const both = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const xy = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`
const centre = (region: Region): Pt => [REGIONS[region].box[0] + REGIONS[region].box[2] / 2, REGIONS[region].box[1] + REGIONS[region].box[3] / 2 + 6]
// 7.4 units a character is the mono face at the largest size the names are set in (map.css).
const span = (text: string, each = 7.4) => text.length * each + 12

function Drawing({ s }: { s: State }) {
  const fold = (region: Region) => (region === 'lower' ? 0 : s[region])
  // An edge into a folded region ends at its summary card.
  const place = (id: Id) => {
    const n = NODES[id]
    const f = fold(n.region)
    const at: Pt = id === 'platform' ? [n.at[0] + 10 * s.hot, n.at[1]] : n.at
    return { p: both(at, centre(n.region), f), f, half: [mix(span(n.name) / 2, 62, f), mix(10, 26, f)] }
  }
  const hot = (id: Id) => (id === 'platform' ? s.hot > 0.5 : id === 'ledge' ? s.wire > 0.9 : id === 'start' && s.route > 0.1)

  const edge = (e: (typeof EDGES)[number], n: number) => {
    const [a, b] = [place(e.a), place(e.b)]
    const grown = clamp(e.fresh ? s.wire : s[e.layer])
    const shared = NODES[e.a].region === NODES[e.b].region ? 1 - ramp(a.f, 0, 0.45) : 1
    const [dx, dy] = [b.p[0] - a.p[0], b.p[1] - a.p[1]]
    const length = Math.hypot(dx, dy)
    if (grown < 0.02 || !shared || length < 40) return null
    const bend = (e.bend ?? 0) * (1 - Math.max(a.f, b.f))
    const mid: Pt = [(a.p[0] + b.p[0]) / 2 - (dy / length) * bend, (a.p[1] + b.p[1]) / 2 + (dx / length) * bend]
    // Out to the edge of the box at each end: the box's half sizes along the way the edge leaves.
    const rim = (from: Pt, half: number[]): Pt => {
      const [ux, uy] = [(mid[0] - from[0]) / Math.hypot(mid[0] - from[0], mid[1] - from[1]), (mid[1] - from[1]) / Math.hypot(mid[0] - from[0], mid[1] - from[1])]
      const r = Math.min(half[0] / Math.abs(ux || 1e-6), half[1] / Math.abs(uy || 1e-6)) + 3
      return [from[0] + ux * r, from[1] + uy * r]
    }
    const [from, to] = [rim(a.p, a.half), rim(b.p, b.half)]
    const upTo = (t: number) => {
      const [q, r] = [both(from, mid, t), both(mid, to, t)]
      return { d: `M${xy(from)} Q${xy(q)} ${xy(both(q, r, t))}`, tip: both(q, r, t), q }
    }
    const line = upTo(grown)
    const aim = Math.atan2(line.tip[1] - line.q[1], line.tip[0] - line.q[0])
    const wing = (turn: number): Pt => [line.tip[0] - 6 * Math.cos(aim + turn), line.tip[1] - 6 * Math.sin(aim + turn)]
    const at = upTo(0.5).tip
    const marked = clamp(s.prov) * (grown > 0.9 ? 1 : 0) * (1 - Math.max(a.f, b.f))
    const lit = e.layer === 'reach' && (e.fresh || (e.a === 'start' && e.b === 'platform')) ? clamp(e.fresh ? ramp(s.route, 0.5, 1) : ramp(s.route, 0, 0.5)) : 0
    return (
      <g key={n} opacity={shared} className={`ms-${e.layer}`}>
        {lit > 0.02 && <path className="ms-band" d={upTo(lit).d} />}
        <path className={`sp-line ms-edge${s.prov > 0.5 ? ` ms-${e.from}` : ''}${e.fresh ? ' sp-heavy' : ''}`} d={line.d} />
        {e.layer !== 'where' && grown > 0.3 && <path className="sp-line ms-edge" d={`M${xy(wing(0.45))} L${xy(line.tip)} L${xy(wing(-0.45))}`} />}
        {e.from === 'wired' && marked > 0 && (
          <path className="ms-file" opacity={marked} transform={`translate(${xy(at)})`} d="M-4,-5.5 H1.5 L4,-3 V5.5 H-4 Z M1.5,-5.5 V-3 H4" />
        )}
        {e.from === 'proposed' && marked > 0 && (
          <g opacity={marked} transform={`translate(${xy(at)})`}>
            <circle className="ms-file" r="6.5" />
            <text y="4" textAnchor="middle" className="sp-strong ms-small">
              ?
            </text>
          </g>
        )}
      </g>
    )
  }

  return (
    <svg viewBox="0 0 360 316" aria-hidden="true">
      {(Object.keys(REGIONS) as Region[]).map((id) => {
        const { name, box, card } = REGIONS[id]
        const f = fold(id)
        const warm = id === 'lower' ? s.hot : id === 'upper' ? s.wire * (1 - f) : 0
        return (
          <g key={id}>
            <rect className={`ms-region${f > 0.5 ? ' ms-region--cold' : warm > 0.5 ? ' ms-region--hot' : ''}`} x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx="6" />
            <text x={box[0] + 8} y={box[1] + 16} className="sp-strong">
              {name}
            </text>
            {(f > 0.5 || warm > 0.5) && (
              <text x={box[0] + box[2] - 8} y={box[1] + 16} textAnchor="end" className="sp-soft ms-small">
                {f > 0.5 ? 'cold' : 'hot'}
              </text>
            )}
            {card?.map((line, n) => (
              <text key={line} x={box[0] + box[2] / 2} y={centre(id)[1] + 4 + (n - (card.length - 1) / 2) * 15} textAnchor="middle" opacity={ramp(f, 0.5, 1)}>
                {line}
              </text>
            ))}
          </g>
        )
      })}
      {EDGES.map(edge)}
      {IDS.map((id) => {
        const n = NODES[id]
        const { p, f } = place(id)
        const [w, cw] = [span(n.name), span(n.chip, 6.6) - 2]
        return (
          f < 0.75 && (
            <g key={id} transform={`translate(${xy(p)}) scale(${mix(1, 0.6, f).toFixed(3)})`} opacity={1 - ramp(f, 0.15, 0.7)}>
              <rect className={hot(id) ? 'sp-box sp-tint-a sp-heavy' : 'sp-box'} x={-w / 2} y="-10" width={w} height="20" rx="4" />
              <text y="4" textAnchor="middle" className="sp-strong">
                {n.name}
              </text>
              <rect className="ms-chip" x={-cw / 2} y="12" width={cw} height="15" rx="7.5" />
              <text y="23" textAnchor="middle" className="ms-small">
                {n.chip}
              </text>
            </g>
          )
        )
      })}
    </svg>
  )
}

const ALT =
  `The interaction map as a data structure. Objects sit in four region boxes: start and platform in the lower caves, ledge in the upper caves, boss, gate and double jump in the boss arena, NPC and flag in the town. Each object carries an attribute: a material, a tag such as needs double_jump on the ledge, or a state such as alive on the boss. ` +
  `Edges are typed by layer: ${Object.values(LAYERS).join(', ')}. Each edge is also marked with where it came from: ${Object.values(SOURCES).join('; ')}. The boss sets the flag, and the flag opens the gate and releases the NPC's reward, all wired. The model proposes that the double jump is what reaches the ledge. ` +
  `The cold regions fold into summary cards, for example the upper caves: ${REGIONS.upper.card!.join(', ')}. Then the platform is moved half a tile, a new derived edge appears from the platform to the ledge, and the upper caves unfold. ` +
  `Three checks run on the hot part: ${CHECKS.join('; ')}. The first fails and returns the ${ROUTE}, which is highlighted on the map.`

function Structure({ beat }: { beat: number }) {
  const { root, s } = useNumbers(beat)
  const ran = s.checks > 0.5
  return (
    <div ref={root} className="ms" role="img" aria-label={ALT}>
      <div className="ms-grid">
        <Drawing s={s} />
        <div className="ms-side" aria-hidden="true">
          <ul className="ms-key" style={{ opacity: mix(0.4, 1, clamp(s.where)) }}>
            {(Object.keys(LAYERS) as Layer[]).map((layer) => (
              <li key={layer}>
                <svg viewBox="0 0 28 10" className={`ms-${layer}`}>
                  <path className="sp-line ms-edge" d="M2,5 H26" />
                </svg>
                {LAYERS[layer]}
              </li>
            ))}
          </ul>
          <ul className="ms-key" style={{ opacity: mix(0.4, 1, clamp(s.prov)) }}>
            {(Object.keys(SOURCES) as Source[]).map((from) => (
              <li key={from}>
                <svg viewBox="0 0 28 10">
                  <path className={`sp-line ms-${from}`} d="M2,5 H26" />
                </svg>
                {SOURCES[from]}
              </li>
            ))}
          </ul>
          <div className="sp-panel ms-checks" style={{ opacity: mix(0.4, 1, clamp(s.checks)) }}>
            <p className="sp-title">checks</p>
            <ol>
              {CHECKS.map((check, n) => (
                <li key={check} data-result={ran ? (n ? 'pass' : 'fail') : undefined}>
                  <b>{ran ? (n ? '✓' : '✗') : '·'}</b>
                  {check}
                </li>
              ))}
            </ol>
            <p className="ms-route" style={{ visibility: s.route > 0.5 ? 'visible' : 'hidden' }}>
              {ROUTE}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function MapStructure() {
  return (
    <Fig
      id="map-structure"
      labels={LABELS}
      rest={REST}
      // The floor covers the 1.8 s the layers take to draw in one after another.
      ms={pace(LABELS, 3200)}
      caption="The map keeps where every edge came from, folds what nobody is touching into a few lines, and answers a failed check with the route that broke it."
    >
      {(beat) => <Structure beat={beat} />}
    </Fig>
  )
}
