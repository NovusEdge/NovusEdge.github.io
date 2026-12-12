// The five figures of "True Intelligence Needs Continuity", mounted by a ```continuity-figure fence
// that names one. useBeats rests on the last beat for the server and for reduced motion, so the last
// beat of every figure is the complete drawing. Their styles are continuity-figures.css.
import type { CSSProperties, ReactNode } from 'react'
import { useBeats } from './agent-figures'
import { GraphFrame, Rule, muted } from './graph-frame'
import { ArrowDown } from './icons'
import { Swap } from './spatial/kit'
import './continuity-figures.css'

const body = 'cf px-4 py-8 text-[11px] leading-relaxed sm:px-8 sm:py-10 sm:text-[13px]'
const vars = (values: Record<string, string | number>) => values as CSSProperties

const MOMENTS = Array.from({ length: 14 }, (_, i) => i)
const CUTOFF = 6
// Beat b is b moments after the cutoff. 650 is also the travel time of .cf-now in the stylesheet.
const STREAM_MS = [1600, ...Array<number>(MOMENTS.length - CUTOFF - 1).fill(650), 3400]

function SnapshotVsStream() {
  const { ref, beat } = useBeats(STREAM_MS)
  const lived = CUTOFF + beat
  return (
    <GraphFrame ref={ref} title="snapshot vs stream" className={body}>
      <p className="sr-only">
        A person and a model share one timeline. Up to the training cutoff they hold the same moments. After the cutoff the person adds a new moment
        at every step. The model adds none. It holds the current chat for a while and then loses it.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="cf-stream" data-beat={beat} style={vars({ '--n': MOMENTS.length, '--cut': CUTOFF, '--now': lived })}>
          <span className={`cf-cutlabel ${muted}`}>training cutoff</span>
          <span className={`row-start-2 ${muted}`}>person</span>
          <div className="cf-track col-start-2 row-start-2">
            {MOMENTS.map((i) => (
              <i key={i} className={i >= lived ? '' : beat > 0 && i === lived - 1 ? 'cf-gold' : 'cf-on'} />
            ))}
          </div>
          <span className={`row-start-3 ${muted}`}>model</span>
          <div className="cf-track col-start-2 row-start-3">
            {MOMENTS.map((i) => (
              <i key={i} className={i < CUTOFF ? 'cf-blue' : i === lived - 1 ? 'cf-outline' : ''} />
            ))}
            <b className="cf-snapshot" />
          </div>
          <div className="cf-lines">
            <b className="cf-cutline graph-rule-y" />
            <b className="cf-now">
              <span>now</span>
            </b>
          </div>
          <span className={`cf-chat-key ${muted}`}>
            <i />
            current chat
          </span>
        </div>
        <Rule />
        <p>The model keeps nothing after its training cutoff.</p>
      </div>
    </GraphFrame>
  )
}

const YEARS = [2009, 2012, 2014, 2016, 2018, 2020, 2022, 2024]
// BATCHED[slot] is the document that lands there: slots 0 to 3 are batch 1, 4 to 7 batch 2.
const BATCHED = [5, 2, 7, 0, 3, 6, 1, 4]
const tone = (doc: number) => `${16 + doc * 11}%`
// 0: the copies fade out in their batches. 1: they are put back on their originals, unseen. 2: they travel, and stay.
const SHUFFLE_MS = [700, 1300, 5600]

function Shuffle() {
  const { ref, beat } = useBeats(SHUFFLE_MS)
  return (
    <GraphFrame ref={ref} title="the shuffle" className={body}>
      <p className="sr-only">
        Eight documents sit in date order from 2009 to 2024. Training shuffles them into two batches of four. In the batches they are out of order and
        have no dates.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="cf-shuffle" data-beat={beat}>
          <p className={`mb-3 ${muted}`}>documents in date order</p>
          <ol className="cf-docs cf-written">
            {YEARS.map((year, doc) => (
              <li key={year} style={vars({ '--tone': tone(doc) })}>
                <span>{year}</span>
              </li>
            ))}
          </ol>
          <p className={`cf-mid ${muted}`}>
            <ArrowDown className="size-3.5" />
            shuffle
          </p>
          <ol className="cf-docs cf-batched">
            {BATCHED.map((doc, slot) => (
              <li key={doc} style={vars({ '--tone': tone(doc), '--dx': doc - slot, '--i': doc })}>
                <span>{YEARS[doc]}</span>
              </li>
            ))}
          </ol>
          <p className={`cf-batches ${muted}`}>
            <span>batch 1</span>
            <span>batch 2</span>
          </p>
        </div>
        <Rule />
        <p>The shuffle throws away the order and the dates.</p>
      </div>
    </GraphFrame>
  )
}

const HEARD = ['A', 'A', 'A', 'A', 'A', 'B', 'A', 'A']
const FIRST_B = HEARD.indexOf('B')
// Beat b is b hearings in. The beat where source B arrives stays up longer.
const HEARD_MS = [...HEARD.map((_, i) => (i === 0 ? 1100 : i === FIRST_B + 1 ? 2000 : 750)), 3600]

function TwoNumbers() {
  const { ref, beat } = useBeats(HEARD_MS)
  // Belief counts a hearing only when its source is new.
  const newSource = (i: number) => HEARD.indexOf(HEARD[i]) === i
  const sources = HEARD.slice(0, beat).filter((_, i) => newSource(i)).length
  return (
    <GraphFrame ref={ref} title="two numbers per memory" className={body}>
      <p className="sr-only">
        A claim is heard eight times. Source A says it seven times and source B says it once. Availability goes up at every hearing and ends at 8.
        Belief goes up only when a new source says it and ends at 2.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="cf-heard" style={vars({ '--n': HEARD.length })}>
          <span className={muted}>heard from</span>
          <div className="cf-track">
            {HEARD.map((source, i) => (
              <span key={i} className={i >= beat ? 'opacity-0' : newSource(i) ? 'cf-new-source' : ''}>
                {source}
              </span>
            ))}
          </div>
          <span />
          <span>availability</span>
          <div className="cf-track">
            {HEARD.map((_, i) => (
              <i key={i} className={i < beat ? 'cf-gold' : ''} />
            ))}
          </div>
          <b className="cf-count">{beat}</b>
          <span>belief</span>
          <div className="cf-track">
            {HEARD.map((_, i) => (
              <i key={i} className={i < beat && newSource(i) ? 'cf-blue' : ''} />
            ))}
          </div>
          <b className="cf-count">{sources}</b>
        </div>
        <Rule />
        <p>Only a new source raises belief.</p>
      </div>
    </GraphFrame>
  )
}

// The axis runs from 2019 to now, seven years on.
const share = (n: number) => (n - 2019) / 7
const year = (n: number) => `${share(n) * 100}%`
const AXIS = [
  { at: '0%', label: '2019' },
  { at: year(2021), label: '2021' },
  { at: year(2023), label: '2023' },
  { at: '100%', label: 'now' },
]
// Bob's bar is drawn from 2021 and scaled from its right end, so this is how much of it shows from 2023.
const BOB_FROM_2023 = (1 - share(2023)) / (1 - share(2021))
const WHEN_MS = [3200, 4200]

function ContradictionNeedsTime() {
  const { ref, beat } = useBeats(WHEN_MS)
  const overlap = beat === 1
  return (
    <GraphFrame ref={ref} title="contradiction needs time" className={body}>
      <p className="sr-only">
        Two claims sit on a timeline from 2019 to now. One says the CEO is Alice and covers 2019 to 2023. The other says the CEO is Bob. When Bob's
        claim starts in 2023 the dates do not overlap and Bob has replaced Alice. When Bob's claim starts in 2021 both claims cover 2021 to 2023 and
        they contradict each other.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="cf-when" data-beat={beat} style={vars({ '--alice-to': year(2023), '--clash-from': year(2021), '--bob-scale': overlap ? 1 : BOB_FROM_2023 })}>
          <div className="cf-claims">
            <i className="cf-key cf-alice" />
            <span>"The CEO is Alice"</span>
            <span className={muted}>2019 to 2023</span>
            <i className="cf-key cf-bob" />
            <span>"The CEO is Bob"</span>
            <span className={muted}>
              <Swap show={beat} options={['2023 to now', '2021 to now']} />
            </span>
          </div>
          <div className="cf-spans">
            <i className="cf-alice" />
            <i className="cf-bob" />
            <b className="cf-clash" />
          </div>
          <div className={`cf-years ${muted}`}>
            {AXIS.map(({ at, label }) => (
              <span key={label} style={{ left: at }}>
                {label}
              </span>
            ))}
          </div>
        </div>
        <Rule />
        <p className="cf-verdict">
          <Swap show={beat} options={['No overlap means a change.', <span className="cf-bad">An overlap means a contradiction.</span>]} />
        </p>
      </div>
    </GraphFrame>
  )
}

const COLS = 32
const ROWS = 8
type Region = { x: number; y: number; w: number; h: number }
const FLAW: Region = { x: 5, y: 5, w: 2, h: 2 }
const PATCH: Region = { x: 23, y: 0, w: 9, h: 3 }
const inside = (r: Region, x: number, y: number) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h
const place = (r: Region): CSSProperties => ({
  left: `${(r.x / COLS) * 100}%`,
  top: `${(r.y / ROWS) * 100}%`,
  width: `${(r.w / COLS) * 100}%`,
  height: `${(r.h / ROWS) * 100}%`,
})
// --d is when the flaw reaches a dot: its distance from where the flaw went in, made ragged by a fixed
// pattern (Math.random would give the server and the client different markup). Built once, so a beat
// re-renders the frame without diffing every dot.
const DOTS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const [x, y] = [i % COLS, Math.floor(i / COLS)]
  const reach = Math.hypot(x - FLAW.x - 0.5, y - FLAW.y - 0.5)
  return (
    <i
      key={i}
      data-flaw={inside(FLAW, x, y) ? '' : undefined}
      data-patch={inside(PATCH, x, y) ? '' : undefined}
      style={vars({ '--d': `${Math.round(reach * 70 + ((i * 37) % 11) * 22)}ms` })}
    />
  )
})
// 0: every context in line. 1: the flaw goes in. 2: it spreads. 3: the patch goes in, and stays put.
const SPREAD_MS = [1300, 1300, 4000, 4600]

function NarrowInBroadOut() {
  const { ref, beat } = useBeats(SPREAD_MS)
  return (
    <GraphFrame ref={ref} title="narrow training" className={body}>
      <p className="sr-only">
        A grid of dots stands for the contexts a model works in. Training on one flawed task goes into one small spot and spreads until every dot is
        out of line. Alignment training then goes into one corner. The dots in that corner line up again and the rest stay out of line.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div>
          <div className="cf-grid" data-beat={beat} style={vars({ '--cols': COLS })}>
            {DOTS}
            <b className="cf-ring cf-ring-flaw" style={place(FLAW)} />
            <b className="cf-ring cf-ring-patch" style={place(PATCH)} />
          </div>
          <p className={`cf-legend ${muted}`}>
            <span>
              <i className="cf-ring-flaw" />
              trained on one flawed task
            </span>
            <span>
              <i className="cf-ring-patch" />
              alignment training
            </span>
          </p>
        </div>
        <Rule />
        <p>Only the flaw spreads.</p>
      </div>
    </GraphFrame>
  )
}

const FIGURES: Record<string, () => ReactNode> = {
  'snapshot-vs-stream': SnapshotVsStream,
  shuffle: Shuffle,
  'two-numbers': TwoNumbers,
  'contradiction-needs-time': ContradictionNeedsTime,
  'narrow-in-broad-out': NarrowInBroadOut,
}

export function ContinuityFigure({ name }: { name: string }) {
  const Figure = FIGURES[name]
  return Figure ? <Figure /> : null
}
