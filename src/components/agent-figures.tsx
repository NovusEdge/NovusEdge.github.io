// The four figures of "Your agents are lazy", mounted by an ```agent-figure fence that names one.
// The chat turns, the [x] punch list and the dashed-arrow paths are ported from Chat, GraphCheck and
// GraphFlow in shadcn-labs/mdxcn (MIT, Copyright (c) 2026 Keshav Bagaade), cut down to fixed content.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { GraphFrame, Rule, RuleY, accent, muted, onEdge } from './graph-frame'
import { useAutoplay } from './spatial/kit'

const bad = 'text-[var(--graph-bad)]'
const body = 'px-4 py-8 text-[12px] leading-relaxed sm:px-8 sm:py-10 sm:text-[14px]'
// Hidden parts keep their place in the layout, so the frame never changes height during a loop.
const reveal = (on: boolean) => `transition duration-300 ease-out ${on ? 'opacity-100' : 'translate-y-1.5 opacity-0'}`

// Steps through one beat per entry of `ms`, looping while the figure is on screen. The first render
// and reduced motion both show the last beat, which is the whole figure.
export function useBeats(ms: number[]) {
  const ref = useRef<HTMLElement>(null)
  const [beat, setBeat] = useState(ms.length - 1)
  const { motion: moves, running, paused, toggle } = useAutoplay(ref)

  useEffect(() => {
    if (moves) setBeat(0)
  }, [moves])
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setBeat((beat + 1) % ms.length), ms[beat])
    return () => clearTimeout(timer)
  }, [running, beat, ms])

  const pause = moves ? (
    <button
      type="button"
      aria-pressed={paused}
      aria-label="Pause animation"
      onClick={toggle}
      className={`${onEdge} ${muted} right-5 bottom-0 translate-y-1/2 cursor-pointer px-2 py-2 text-[11px] uppercase tracking-wide hover:text-charcoal dark:hover:text-bone`}
    >
      [ {paused ? 'play' : 'pause'} ]
    </button>
  ) : null
  return { ref, beat, moves, pause }
}

const SECTIONS = ['Abstract', 'Method', 'Results', 'Limitations', 'Appendix']
const READ_MS = [1400, 1800, 2800, 1800, 5000]

function Turn({ by, on = true, className = '', children }: { by?: string; on?: boolean; className?: string; children: ReactNode }) {
  return (
    <li className={`grid grid-cols-[1ch_5ch_minmax(0,1fr)] items-baseline gap-x-3 ${by ? 'mt-4 first:mt-0' : 'mt-1'} ${reveal(on)}`}>
      <span className={accent}>{by === 'you' ? '>' : ''}</span>
      <span className={muted}>{by}</span>
      <span className={className}>{children}</span>
    </li>
  )
}

function ReadVsSaid() {
  const { ref, beat, pause } = useBeats(READ_MS)
  return (
    <GraphFrame ref={ref} title="what it read vs what it said" className={body}>
      <p className="sr-only">
        You ask an agent to read a paper. It opens the link, which is the abstract page, and replies: Read it! The paper shows the method beats every
        baseline and scales cleanly. Then it says done. Of the paper's five sections it opened only the abstract. Method, results, limitations and
        appendix were never opened, and the caveats were in the limitations.
      </p>
      <div aria-hidden="true" className="grid gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-8">
        <ol>
          <Turn by="you">read this paper and tell me what it found</Turn>
          <Turn by="agent" on={beat >= 1} className={muted}>
            opens the link, gets the abstract page
          </Turn>
          <Turn on={beat >= 2}>Read it! The paper shows the method beats every baseline and scales cleanly.</Turn>
          <Turn on={beat >= 3} className={`font-semibold ${accent}`}>
            done ✓
          </Turn>
        </ol>
        <div className="relative pt-6 sm:pt-0 sm:pl-8">
          <RuleY className="inset-y-0 left-0 max-sm:hidden" />
          <span aria-hidden="true" className="graph-rule absolute inset-x-0 top-0 sm:hidden" />
          <p className={muted}>paper.pdf</p>
          <ul className="mt-3 flex flex-col gap-1.5">
            {SECTIONS.map((name, i) => {
              const read = i === 0 && beat >= 1
              const caveat = name === 'Limitations' && beat >= 4
              return (
                <li key={name} className={`grid grid-cols-[3ch_minmax(0,1fr)] gap-x-3 transition-colors duration-300 ${read ? '' : caveat ? bad : muted}`}>
                  <span className={read ? accent : ''}>{read ? '[x]' : '[ ]'}</span>
                  <span>
                    {name}
                    {name === 'Limitations' ? <span className={`ml-3 whitespace-nowrap ${reveal(caveat)} inline-block`}>← the caveats</span> : null}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className={`mt-3 ${reveal(beat >= 4)}`}>1 of 5 sections opened</p>
        </div>
      </div>
      {pause}
    </GraphFrame>
  )
}

// Expected points for a guess at 30% confidence: 0.3 × 1 + 0.7 × (the score for a wrong answer).
const RULES = [
  { rule: 'right = +1, wrong = 0', sum: '0.3 × 1 + 0.7 × 0', guess: 0.3, shown: '+0.3' },
  { rule: 'right = +1, wrong = −1', sum: '0.3 × 1 + 0.7 × −1', guess: -0.4, shown: '−0.4' },
]
// On a phone the label takes its own line, so the bars get the full width instead of what's left after 12ch.
const scoreRow = 'grid grid-cols-[minmax(0,1fr)_4ch_4ch] sm:grid-cols-[12ch_minmax(0,1fr)_4ch_4ch] items-center gap-x-3'

function ScoreRow({ label, value, shown, wins }: { label: string; value: number; shown: string; wins: boolean }) {
  const reduce = useReducedMotion()
  return (
    <div className={`${scoreRow} ${wins ? '' : muted}`}>
      <span className="col-span-full mb-1 sm:col-span-1 sm:mb-0">{label}</span>
      {/* The track spans −0.5 to +0.5, so a bar's width in percent is its value times 100. */}
      <span className="relative h-[1.1em]">
        <RuleY className="-inset-y-1.5 left-1/2" />
        {value ? (
          <motion.span
            className={`graph-bar absolute inset-y-0 ${value > 0 ? `left-1/2 origin-left ${accent}` : `right-1/2 origin-right ${bad}`}`}
            style={{ '--w': `${Math.abs(value) * 100}%` } as CSSProperties}
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        ) : null}
      </span>
      <span className="text-right tabular-nums">{shown}</span>
      <span className={`font-semibold ${accent}`}>{wins ? 'wins' : ''}</span>
    </div>
  )
}

function GuessVsIdk() {
  return (
    <GraphFrame title="expected points at 30% sure" className={body}>
      <p className="sr-only">
        Expected points for a model that is 30% sure, with a right answer worth one point. If a wrong answer costs nothing, guessing scores +0.3 and "I
        don't know" scores 0, so guessing wins. If a wrong answer costs a point, guessing scores −0.4 and "I don't know" still scores 0, so "I don't
        know" wins. With that penalty, "I don't know" wins whenever the model is under 50% sure.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-7">
        {RULES.map(({ rule, sum, guess, shown }) => (
          <div key={rule} className="flex flex-col gap-2">
            <p className="flex flex-wrap justify-between gap-x-6">
              <span>{rule}</span>
              <span className={muted}>guess = {sum}</span>
            </p>
            <ScoreRow label="guess" value={guess} shown={shown} wins={guess > 0} />
            <ScoreRow label="I don't know" value={0} shown="0" wins={guess < 0} />
          </div>
        ))}
        <div className={`${scoreRow} ${muted} -mt-4 text-[11px]`}>
          <span className="hidden sm:block" />
          <span className="flex justify-between">
            <span>−0.5</span>
            <span>0</span>
            <span>+0.5</span>
          </span>
        </div>
        <Rule />
        <p>
          With the penalty, <span className={accent}>"I don't know" wins whenever the model is under 50% sure.</span>
        </p>
      </div>
    </GraphFrame>
  )
}

const CAUSES = ['lazy', 'overcautious', 'limited', 'sabotaging']
const CAUSE_MS = [1500, 1500, 1500, 1500]

function FourCauses() {
  const { ref, beat, moves, pause } = useBeats(CAUSE_MS)
  // Standing still, no cause is singled out: a fixed highlight would read as the answer.
  const lit = (i: number) => !moves || i === beat
  return (
    <GraphFrame ref={ref} title="four causes, one output" className={body}>
      <p className="sr-only">
        Four different agents, a lazy one, an overcautious one, a deliberately limited one and a sabotaging one, all hand you the same output: done,
        with quietly worse work. From the output alone you cannot tell which one you got.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="flex items-stretch">
          <ul className="flex min-w-0 flex-1 flex-col gap-3">
            {CAUSES.map((cause, i) => (
              <li key={cause} className={`flex items-center gap-3 transition-colors duration-500 ${lit(i) ? '' : muted}`}>
                <span className="w-[12ch] shrink-0">{cause}</span>
                <span className={`flex flex-1 items-center gap-1 transition-colors duration-500 ${lit(i) ? accent : 'text-charcoal/35 dark:text-bone/30'}`}>
                  <span className="h-px min-w-4 flex-1 border-t border-dashed border-current" />
                  <span>▶</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="relative ml-3 flex w-[15ch] shrink-0 flex-col justify-center pl-4 sm:w-auto sm:pr-10 sm:pl-6">
            <RuleY />
            <span className={`font-semibold ${accent}`}>done ✓</span>
            <span>quietly worse work</span>
          </div>
        </div>
        <Rule />
        <p>
          Which one was it? <span className={muted}>From your side of the chat, all four look like this.</span>
        </p>
      </div>
      {pause}
    </GraphFrame>
  )
}

// Bar widths double per step to draw the growth; they are not measurements.
const STEPS = [
  { step: 'summary', note: 'abstract only', size: 12.5 },
  { step: 'spec', note: 'built on it', size: 25 },
  { step: 'code', note: 'built on that', size: 50 },
  { step: 'shipped', note: 'users hit it', size: 100 },
]
const STEP_MS = [1300, 1300, 1300, 1300, 4500]
const stepRow = 'grid grid-cols-[8ch_13ch_minmax(0,1fr)] items-center gap-x-3'

function Compounding() {
  const { ref, beat, pause } = useBeats(STEP_MS)
  return (
    <GraphFrame ref={ref} title="the mistake compounds" className={body}>
      <p className="sr-only">
        Four steps in a row: a summary made from the abstract only, a spec built on the summary, code built on the spec, and a shipped product that
        users hit. The original mistake gets bigger at every step, because each step assumes the last one was right.
      </p>
      <div aria-hidden="true" className="flex flex-col">
        <p className={`${stepRow} ${muted} mb-2`}>
          <span>step</span>
          <span />
          <span className={bad}>the mistake</span>
        </p>
        {STEPS.map(({ step, note, size }, i) => (
          <div key={step}>
            {i > 0 ? <p className={`${muted} leading-tight`}>↓</p> : null}
            <p className={`${stepRow} transition-colors duration-300 ${beat >= i ? '' : muted}`}>
              <span>{step}</span>
              <span className={muted}>{note}</span>
              <span className="h-[1.1em]">
                <span
                  className={`graph-bar block h-full origin-left transition-transform duration-700 ease-out ${bad} ${beat >= i ? '' : 'scale-x-0'}`}
                  style={{ '--w': `${size}%` } as CSSProperties}
                />
              </span>
            </p>
          </div>
        ))}
        <div className="mt-6">
          <Rule />
        </div>
        <p className={`mt-6 ${reveal(beat >= 4)}`}>
          Nobody checked the summary, <span className={muted}>and every step after it assumed the last one was right.</span>
        </p>
      </div>
      {pause}
    </GraphFrame>
  )
}

const FIGURES: Record<string, () => ReactNode> = {
  'read-vs-said': ReadVsSaid,
  'guess-vs-idk': GuessVsIdk,
  'four-causes': FourCauses,
  compounding: Compounding,
}

export function AgentFigure({ name }: { name: string }) {
  const Figure = FIGURES[name]
  return Figure ? <Figure /> : null
}
