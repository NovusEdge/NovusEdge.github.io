import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CornerDownRight, Maximize } from 'lucide-react'
import { prefersReducedMotion } from '../../lib/motion'
import type { Project } from '../../content/projects'
import { PROJECT_PAGES } from './content'
import { Flock } from './flocc-flock'
import { Panel, SHADER_PAIRS } from '../../components/shader-wipe'
import { PixelSprite } from '../../components/pet/pixel-sprite'
import type { Sprite } from '../../lib/pet/sprite'
import clawdJson from './clawd.json'
import SundialDial from './sundial-dial'
import './sundial.css'
import './folo.css'

type SceneProps = { playing: boolean }

export type Cover = {
  /* wide: headline across the top, blurb and links beside the scene.
     tall: the scene is a full-height column on the right (a phone, a tower, a dial).
     band: the scene runs the full width between the headline and the links. */
  layout: 'wide' | 'tall' | 'band'
  /* The detail page's own headline, in the reader's language. Its second part goes in a span, which the stylesheet colours and may break onto its own line. */
  head: (t: TFunction) => ReactNode
  blurb: (p: Project) => ReactNode
  Scene: (props: SceneProps) => ReactNode
  /* The detail page's background per theme, so the sheet that grows out of the
     leaf lands on the colour the page is about to paint. */
  page?: { dark: string; light: string }
}

/* Each scene's markup at rest is its finished state, which is also what reduced
   motion shows. `build` returns the callback that puts that state back. */
function useLoop(playing: boolean, build: (loop: gsap.core.Timeline) => () => void, scope?: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    if (!playing || prefersReducedMotion()) return
    return build(gsap.timeline({ repeat: -1 }))
  }, { scope, dependencies: [playing], revertOnUpdate: true })
}

function DocketScene({ playing }: SceneProps) {
  const { t } = useTranslation()
  const [stage, setStage] = useState(2)
  useLoop(playing, (loop) => {
    loop.call(setStage, [0], 0).call(setStage, [1], 2.2).call(setStage, [2], 4.4).set({}, {}, 8.6)
    return () => setStage(2)
  })
  const decided = stage > 0
  const explore = t('portfolio.scene.docket.explore')
  return (
    <div className="pf-dk" data-stage={stage}>
      <div className="pf-dk-task">
        <span className="pf-label">{t('portfolio.scene.docket.task')}</span>
        <p>{t('portfolio.scene.docket.taskText')}</p>
      </div>
      <ul className="pf-dk-tree">
        <li data-state={decided ? 'out' : undefined}>
          <i /><b>{decided ? '×' : '·'}</b><span>{t('portfolio.scene.docket.fixed')}</span><small>{decided ? t('portfolio.scene.docket.ruledOut') : explore}</small>
        </li>
        <li data-state={decided ? 'settled' : undefined}>
          <i /><b>{decided ? <CornerDownRight aria-hidden="true" /> : '·'}</b><span>{t('portfolio.scene.docket.refundable')}</span><small>{decided ? t('portfolio.scene.docket.settled') : explore}</small>
          <p className="pf-dk-next"><em>{t('portfolio.scene.docket.nextStep')}</em>{t('portfolio.scene.docket.nextText')}</p>
        </li>
        <li>
          <i /><b>?</b><span>{t('portfolio.scene.docket.dates')}</span><small>{decided ? t('portfolio.scene.docket.open') : explore}</small>
        </li>
      </ul>
      <div className="pf-dk-record">
        <span className="pf-label">{t(decided ? 'portfolio.scene.docket.carried' : 'portfolio.scene.docket.before')}</span>
        <p>{t(decided ? 'portfolio.scene.docket.carriedText' : 'portfolio.scene.docket.beforeText')}</p>
      </div>
    </div>
  )
}

// Stage 0: two claims disagree. 1: an observation backs the first. 2: it becomes a fact and the other is superseded, not deleted.
function EngrammicScene({ playing }: SceneProps) {
  const { t } = useTranslation()
  const [stage, setStage] = useState(2)
  useLoop(playing, (loop) => {
    loop.call(setStage, [0], 0).call(setStage, [1], 2.4).call(setStage, [2], 4.8).set({}, {}, 9)
    return () => setStage(2)
  })
  const k = (key: string) => t(`portfolio.scene.engrammic.${key}`)
  const state = ['conflict', 'checking', 'kept'][stage]
  return (
    <div className="pf-eg" data-stage={stage}>
      <ol className="pf-eg-records">
        <li data-kind={stage === 2 ? 'fact' : 'claim'}>
          <small>{k(stage === 2 ? 'fact' : 'claim')}</small>
          <p>{k('claimA')}</p>
          <span>{k('sourceA')} · {k('evidence')} <b>{stage === 0 ? 1 : 3}</b></span>
        </li>
        <li className="pf-eg-obs">
          <small>{k(stage === 0 ? 'conflict' : 'observation')}</small>
          {stage > 0 && <p>{k('observationText')}</p>}
        </li>
        <li data-kind={stage === 2 ? 'superseded' : 'claim'}>
          <small>{k(stage === 2 ? 'superseded' : 'claim')}</small>
          <p>{k('claimB')}</p>
          <span>{k('sourceB')}{stage === 2 && <em> · {k('supersededBy')}</em>}</span>
        </li>
      </ol>
      <div className="pf-eg-record">
        <span className="pf-label">{k(state)}</span>
        <p>{k(`${state}Text`)}</p>
      </div>
    </div>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')

function useSeconds(playing: boolean) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [playing])
  return seconds
}

function FoloScene({ playing }: SceneProps) {
  const box = useRef<HTMLDivElement>(null)
  const [calling, setCalling] = useState(false)
  const seconds = useSeconds(playing)

  useEffect(() => {
    const el = box.current
    if (!el) return
    // 1.06 is the smallest scale at which the phone's 11.5px status bar reaches 12px; 292 is the phone's width with its ring.
    const fit = new ResizeObserver(([entry]) => el.style.setProperty('--s', String(Math.min(1.06, entry.contentRect.width / 292))))
    fit.observe(el)
    return () => fit.disconnect()
  }, [])

  useLoop(playing, (loop) => {
    const rise = { opacity: 0, y: 10, duration: 0.5, stagger: 0.22, ease: 'power2.out' }
    loop
      .call(setCalling, [false], 0)
      .from('.pf-fo-morning > *, .pf-fo-morning li', { ...rise }, 0.3)
      .call(setCalling, [true], 5)
      .from('.pf-fo-calling > *', { ...rise }, 5.3)
      .fromTo('.fo-answer i', { scale: 1 }, { scale: 1.12, duration: 0.45, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 6.2)
      .set({}, {}, 9.6)
    return () => setCalling(false)
  }, box)

  return (
    // The phone shows folo's own screens, which are English, so its text is not in the catalogs.
    <div ref={box} className="fo pf-fo" aria-hidden="true">
      <div className="fo-phone">
        <div className="fo-screen">
          <i className="fo-isl" />
          <div className="fo-sb"><span>{calling ? '09:58' : '07:30'}</span><span>folo</span></div>
          <div className={`fo-scene fo-fade pf-fo-morning${calling ? '' : ' is-on'}`}>
            <div className="fo-call">
              <div className="fo-av">f</div>
              <div className="fo-name">folo</div>
              <div className="fo-sub"><i className="fo-dot" /> 00:{pad(14 + (seconds % 45))} · morning call</div>
            </div>
            <p className="fo-say">Three things today. Sana at ten is the one that matters.</p>
            <ul className="fo-list">
              <li><span>10:00</span> Sana · pilot call</li>
              <li><span>14:00</span> Leah · 1:1</li>
              <li><span>17:00</span> Investor update goes out</li>
            </ul>
          </div>
          <div className={`fo-scene fo-fade pf-fo-calling${calling ? ' is-on' : ''}`}>
            <div className="fo-call">
              <div className="fo-av">f</div>
              <div className="fo-name">folo</div>
              <div className="fo-sub"><i className="fo-dot" /> calling · 2 min before Sana</div>
            </div>
            <p className="fo-say">This one matters. Pick up.</p>
            <p className="fo-note">Open with the start date.</p>
            <div className="fo-answer">
              <i><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg></i>
              Answer
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Loading Circle is left out: a small ring on black reads as an empty frame at the cover's size.
const PASSED_PORTS = SHADER_PAIRS.filter((pair) => pair.port.passed && pair.id !== 'r-rk-loading-circle')

// The detail page's wipe, driven by the loop: the seam crosses each original and its port, which match.
function PostluminalScene({ playing }: SceneProps) {
  const { t } = useTranslation()
  const root = useRef<HTMLElement>(null)
  const original = useRef<HTMLVideoElement>(null)
  const ported = useRef<HTMLVideoElement>(null)
  const [port, setPort] = useState(0)
  const pair = PASSED_PORTS[port]

  useLoop(playing, (loop) => {
    const sweep = { duration: 1.5, ease: 'power2.inOut' }
    PASSED_PORTS.forEach((_, i) => {
      loop
        .call(setPort, [i])
        .fromTo(root.current, { '--split': 50 }, { '--split': 14, ...sweep }, '+=0.6')
        .to(root.current, { '--split': 86, ...sweep, duration: 2.2 })
        .to(root.current, { '--split': 50, ...sweep, duration: 1.1 })
    })
    return () => setPort(0)
  }, root)

  useEffect(() => {
    const lead = ported.current
    const follow = original.current
    if (!lead || !follow) return
    // Two decoders of one file drift apart, and the seam only reads as a match while both show the same frame.
    const sync = () => {
      if (Math.abs(follow.currentTime - lead.currentTime) > 0.15) follow.currentTime = lead.currentTime
    }
    lead.addEventListener('timeupdate', sync)
    for (const video of [lead, follow]) {
      if (playing && !prefersReducedMotion()) void video.play().catch(() => {})
      else video.pause()
    }
    return () => lead.removeEventListener('timeupdate', sync)
  }, [playing, pair.id])

  return (
    <div className="pf-clip">
      <figure ref={root}>
        <div className="pf-clip-frame">
          <Panel id={pair.id} panel="port" videoRef={ported} />
          <div className="pf-pl-over"><Panel id={pair.id} panel="original" videoRef={original} /></div>
          <i className="pf-pl-seam" />
          <span>Shadertoy</span>
          <span>Postluminal</span>
        </div>
        <figcaption>
          <b>{pair.title}</b>
          <span>{t('portfolio.scene.postluminal.note')}</span>
          <small>{pair.credit.author}, {pair.credit.license}</small>
        </figcaption>
      </figure>
    </div>
  )
}

const SERUM_LAUNCH = '/assets/portfolio/serum/launch-v0.2.0'

/* The cover plays a silent 540p loop. A click opens the 1080p cut with its score and the browser's controls
   in a dialog; showModal() puts it in the top layer, clear of the leaf's clipping. */
function SerumScene({ playing }: SceneProps) {
  const { t } = useTranslation()
  const video = useRef<HTMLVideoElement>(null)
  const theatre = useRef<HTMLDialogElement>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (playing && !expanded && !prefersReducedMotion()) void video.current?.play().catch(() => {})
    else video.current?.pause()
  }, [playing, expanded])

  const note = t('portfolio.scene.serum.note')
  const title = `serum v0.2.0, ${note}`
  const expand = () => {
    setExpanded(true)
    theatre.current?.showModal()
  }
  return (
    <div className="pf-clip">
      <figure>
        <button type="button" className="pf-clip-frame" aria-label={`${title}: ${t('portfolio.scene.serum.expand')}`} onClick={expand}>
          {/* The poster is the video's end card, so a closed or still cover costs one 10 kB image. */}
          <video ref={video} muted loop playsInline preload="none" poster={`${SERUM_LAUNCH}.webp`}>
            <source src={`${SERUM_LAUNCH}.webm`} type="video/webm" />
            <source src={`${SERUM_LAUNCH}.mp4`} type="video/mp4" />
          </video>
          <Maximize aria-hidden="true" strokeWidth={2.25} />
        </button>
        <figcaption>
          <b>serum v0.2.0</b>
          <span>{note}</span>
        </figcaption>
      </figure>
      <dialog
        ref={theatre}
        className="pf-theatre"
        aria-label={title}
        onClose={() => setExpanded(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) theatre.current?.close()
        }}
      >
        {/* Mounted only while open, so the 7.6 MB file is fetched on a click and its sound stops on close. */}
        {expanded && <video src={`${SERUM_LAUNCH}.full.mp4`} poster={`${SERUM_LAUNCH}.webp`} controls autoPlay playsInline />}
        <button type="button" onClick={() => theatre.current?.close()}>{t('pet.close')}</button>
      </dialog>
    </div>
  )
}

// The four turns of the detail page's strip, as fractions of its 09:00 to 23:00 axis.
const TURNS = [[9, 12], [9, 13], [9, 53], [22, 41]].map(([h, m]) => ((h * 60 + m - 540) / 840) * 100)

function SundialScene({ playing }: SceneProps) {
  const { t } = useTranslation()
  const [flush, setFlush] = useState(false)
  const seconds = useSeconds(playing)
  useLoop(playing, (loop) => {
    loop.call(setFlush, [false], 0).call(setFlush, [true], 3).set({}, {}, 6.4)
    return () => setFlush(false)
  })
  return (
    <div className="pf-sd" data-flush={flush || undefined}>
      <div className="pf-sd-dial"><SundialDial /></div>
      <p className="pf-sd-clock">
        {t('portfolio.scene.sundial.here', { time: `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}` })}
        <small>{t('portfolio.scene.sundial.note')}</small>
      </p>
      <div className="pf-sd-strip" aria-hidden="true">
        <span>{t(flush ? 'portfolio.scene.sundial.seen' : 'portfolio.scene.sundial.happened')}</span>
        <div className="pf-sd-axis">
          <em>{t('portfolio.scene.sundial.gap')}</em>
          {TURNS.map((x, i) => <b key={i} style={{ '--x': `${x}%`, '--i': i } as CSSProperties} />)}
        </div>
        <p className="pf-sd-times"><time>09:12</time><time>22:41</time></p>
      </div>
    </div>
  )
}

function FloccScene() {
  return (
    <figure className="pf-fl">
      <div className="pf-fl-sky"><Flock /></div>
      <figcaption aria-hidden="true">FIG. 1</figcaption>
    </figure>
  )
}

// The pane below is glowup's own interface, which is English, so its labels are not in the catalogs.
// Names, notes and colours as glowup ships them in installer/internal/packs/packs.json.
// One exception: crt's dim green (#1f9944) is 4.45:1 on its background, so the muted text here is mixed a little toward the pack's text colour to clear 4.5:1.
const PACKS = [
  { name: 'arcade', note: 'neon on deep purple', g: '#1a0b33', ink: '#f0e6ff', mut: '#9b86c9', acc: '#ff3ec8', line: '#ff3ec8', bold: true },
  { name: 'classic', note: 'stock Claude Code', g: '#1f1f24', ink: '#e4e4e7', mut: '#8b8b94', acc: '#d77757', line: '#3a3a42', bold: false },
  { name: 'crt', note: 'green phosphor', g: '#040a05', ink: '#33ff66', mut: 'color-mix(in srgb, #1f9944 82%, #33ff66)', acc: '#8dffb0', line: '#1f9944', bold: true },
  { name: 'cozy', note: 'warm pastels', g: '#2a2220', ink: '#f5e6d3', mut: '#b0997f', acc: '#f4a6b8', line: '#8a6f64', bold: false },
]
const PACK_SECONDS = 3.8
const TABS = ['Changes', 'Diff', 'Agents', 'Plan & context', 'Music']

// glowup's own Clawd clips, copied from hooks/sprites/clawd.ts in the glowup repo; one clip per status step.
const clawd = clawdJson as Sprite
const CLAWD_CLIPS = ['working', 'fail', 'done']

function GlowupScene({ playing }: SceneProps) {
  const root = useRef<HTMLDivElement>(null)
  const [pack, setPack] = useState(0)
  const [step, setStep] = useState(2)
  const look = PACKS[pack]

  useLoop(playing, (loop) => {
    PACKS.forEach((_, i) => {
      const at = i * PACK_SECONDS
      loop.call(setPack, [i], at).call(setStep, [0], at).call(setStep, [1], at + 1.2).call(setStep, [2], at + 2.4)
    })
    loop.set({}, {}, PACKS.length * PACK_SECONDS)
    return () => { setPack(0); setStep(2) }
  })

  // A pack restyles everything it touches, so its colours go on the whole cover and reach the copy (and, on the shelf, the spine) as well.
  useEffect(() => {
    const cover = root.current?.closest<HTMLElement>('[data-cover]')
    if (!cover) return
    for (const key of ['g', 'ink', 'mut', 'acc', 'line'] as const) cover.style.setProperty(`--${key}`, look[key])
  }, [look])

  return (
    <div ref={root} className="pf-gl" data-step={step} data-bold={look.bold || undefined} aria-hidden="true">
      <div className="pf-gl-tabs">
        {TABS.map((tab) => <span key={tab} data-on={tab === 'Plan & context' || undefined}>{tab}</span>)}
      </div>
      <div className="pf-gl-box">
        <span className="pf-gl-legend">context</span>
        <div className="pf-gl-bar"><i style={{ transform: `scaleX(${[0.36, 0.49, 0.62][step]})` }} /><b>┊</b></div>
      </div>
      <div className="pf-gl-box pf-gl-status">
        <div>
          <span className="pf-gl-action">{['Editing', '1 test failed', look.name === 'arcade' ? 'LEVEL UP' : 'Done'][step]}</span>
          <span className="pf-gl-hearts">{step === 0 ? '♥♥♥♥♥' : '♥♥♥♥♡'}</span>
        </div>
        <div className="pf-gl-pet">
          <em>{step === 1 ? 'ouch, 1 failed' : ''}</em>
          <PixelSprite sprite={clawd} clip={CLAWD_CLIPS[step]} scale={8} playing={playing && !prefersReducedMotion()} />
        </div>
      </div>
      <p className="pf-gl-pack">pack <b>{look.name}</b> · {look.note}</p>
    </div>
  )
}

// Lines from the veil page's hero. `keep` is the fragment that survives every pass.
// They stand for an agent's own English context and are erased word by word at the spaces, so they stay as written in every locale.
const RESIDUE = [
  { text: 'the constraint you explained last week is the one that matters', keep: 'you explained' },
  { text: 'retry with a fresh token first, the 401 is not the real error' },
  { text: 'the summariser kept the imports and dropped the constraint', keep: 'dropped the constraint' },
  { text: 'pnpm workspace, so the lockfile lives at the root' },
  { text: 'attempt four failed the same way attempt two failed', keep: 'failed the same way' },
  { text: 'that migration already ran on staging on the 4th' },
  { text: 'keep the CLI local-first, nothing leaves the machine', keep: 'nothing leaves' },
  { text: 'the flake is the clock, not the assertion' },
  { text: 'goal: ship a memory layer with no model in the path', keep: 'a memory layer' },
]
const REST_DECAY = 0.6

// Deterministic, so a word is erased at the same point in every pass.
function threshold(word: string, i: number) {
  let h = i * 2654435761
  for (let k = 0; k < word.length; k++) h = (h ^ word.charCodeAt(k)) * 16777619
  return ((h >>> 0) % 1000) / 1000
}

function Words({ text, seed }: { text: string; seed: number }) {
  return text.split(' ').filter(Boolean).map((word, i) => <i key={i} data-t={threshold(word, i + seed)}>{word}</i>)
}

function VeilScene({ playing }: SceneProps) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const words = gsap.utils.toArray<HTMLElement>('i', root.current)
    const erase = (decay: number) => words.forEach((word) => {
      const t = Number(word.dataset.t)
      word.classList.toggle('is-gone', decay > t)
      word.classList.toggle('is-faded', decay > t - 0.28)
    })
    erase(REST_DECAY)
    if (!playing || prefersReducedMotion()) return
    const pass = { decay: REST_DECAY }
    const update = () => erase(pass.decay)
    const recall = () => ({ decay: 0, duration: 0.9, ease: 'power2.inOut', onUpdate: update })
    gsap.to(pass, recall())
    gsap.timeline({ repeat: -1, repeatDelay: 0.8, delay: 1.6 })
      .fromTo(pass, { decay: 0 }, { decay: 0.95, duration: 6, ease: 'none', onUpdate: update })
      .to(pass, recall(), '+=1.4')
  }, { scope: root, dependencies: [playing], revertOnUpdate: true })

  return (
    <div ref={root} className="pf-vl" aria-hidden="true">
      {RESIDUE.map((line, n) => {
        const at = line.keep ? line.text.indexOf(line.keep) : -1
        return (
          <p key={n} style={{ paddingLeft: `${((n * 5) % 7) * 3}%` }}>
            {line.keep ? (
              <>
                <Words text={line.text.slice(0, at)} seed={n * 3} />
                <u>{line.keep}</u>
                <Words text={line.text.slice(at + line.keep.length)} seed={n * 3 + 41} />
              </>
            ) : (
              <Words text={line.text} seed={n * 3} />
            )}
          </p>
        )
      })}
    </div>
  )
}

// Two of the clouds from atelier.tngl.sh's hero, drawn there in the manner of the cloud beside the tower; the filter roughens the lines like a cut block.
const CLOUDS = [
  {
    box: '0 0 370 140.8',
    puff: 'M33.5 89.9A34.8 34.8 0 0 1 75.2 58.7A45.5 45.5 0 0 1 143.9 22.9A46.5 46.5 0 0 1 229.4 19.9A46.6 46.6 0 0 1 302.7 60.9A21.5 21.5 0 0 1 331.6 82.4A38.1 38.1 0 0 1 313.6 94.2A86.2 86.2 0 0 1 243.8 101.9A139.5 139.5 0 0 1 127 101.9A151.3 151.3 0 0 1 33.5 89.9Z',
    hatch: 'M75.1 88.6A15.9 15.9 0 0 1 93.1 75.1M108.1 61.6A28.1 28.1 0 0 1 142.5 43.7M132.7 71.5A17.7 17.7 0 0 1 157 58.9M164.5 37.8A26 26 0 0 1 203.6 36.4M229.7 44.6A29.3 29.3 0 0 1 268.9 66.5M283.8 72A10.6 10.6 0 0 1 296.3 81.4M142.9 91.4h29.3M209.7 102.4h36.9M218.8 95.2h35.6',
  },
  {
    box: '0 0 215 93.5',
    puff: 'M25.1 56.6A16.4 16.4 0 0 1 44.4 38.4A28.2 28.2 0 0 1 86.4 21A39 39 0 0 1 143.3 26.6A30.3 30.3 0 0 1 182 48.8A18.3 18.3 0 0 1 184.1 58.5A68.7 68.7 0 0 1 141 64.9A105.5 105.5 0 0 1 84.6 65.4A56.4 56.4 0 0 1 42.3 61.3A28.2 28.2 0 0 1 25.1 56.6Z',
    hatch: 'M59.4 57.9A7.6 7.6 0 0 1 67.8 49.9M65.2 42.1A13.4 13.4 0 0 1 85.6 33.7M75.6 46.3A10 10 0 0 1 90.4 40.1M97.3 31.6A16.2 16.2 0 0 1 121.7 34M101.3 38.8A11.7 11.7 0 0 1 119.3 40.6M131.1 43.5A12.9 12.9 0 0 1 146.3 52.2M78.2 62.7h14.1M104.1 65.2h14.4',
  },
]

function AtelierScene({ playing }: SceneProps) {
  const cut = useId()
  return (
    <div className="pf-at" data-playing={playing || undefined} aria-hidden="true">
      <svg width="0" height="0" className="absolute">
        <filter id={cut}x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="6" />
        </filter>
      </svg>
      <img src="/assets/portfolio/atelier-tower.webp" alt="" width="600" height="951" />
      {CLOUDS.map((c, i) => (
        <svg key={i} className="pf-at-cloud" viewBox={c.box}>
          <g filter={`url(#${cut})`}><path className="pf-at-puff" d={c.puff} /><path className="pf-at-hatch" d={c.hatch} /></g>
        </svg>
      ))}
    </div>
  )
}

const lede = (p: Project) => PROJECT_PAGES[p.slug]?.lede ?? p.description

const twoPart = (slug: string) => (t: TFunction) => <>{t(`portfolio.cover.${slug}.head`)}<span>{t(`portfolio.cover.${slug}.headEnd`)}</span></>

// The projects that stand on the shelf, in this order. COVERS also holds covers that are only rendered elsewhere.
export const SHELF = ['atelier', 'docket', 'engrammic', 'postluminal', 'serum', 'folo', 'flocc', 'veil'] as const

export const COVERS: Record<string, Cover> = {
  atelier: {
    layout: 'tall',
    head: twoPart('atelier'),
    blurb: (p) => p.description,
    Scene: AtelierScene,
  },
  docket: {
    layout: 'wide',
    head: twoPart('docket'),
    blurb: lede,
    Scene: DocketScene,
    page: { dark: '#1a1a1a', light: '#f5f2eb' },
  },
  engrammic: {
    layout: 'wide',
    head: twoPart('engrammic'),
    blurb: lede,
    Scene: EngrammicScene,
    page: { dark: '#f4f0e6', light: '#f4f0e6' },
  },
  postluminal: {
    layout: 'wide',
    head: twoPart('postluminal'),
    blurb: (p) => p.description,
    Scene: PostluminalScene,
    page: { dark: '#000', light: '#000' },
  },
  serum: {
    layout: 'wide',
    head: twoPart('serum'),
    blurb: (p) => p.description,
    Scene: SerumScene,
  },
  folo: {
    layout: 'tall',
    head: twoPart('folo'),
    blurb: (p) => p.description,
    Scene: FoloScene,
    page: { dark: '#f2eee5', light: '#f2eee5' },
  },
  sundial: {
    layout: 'tall',
    head: twoPart('sundial'),
    blurb: (p) => p.description,
    Scene: SundialScene,
    page: { dark: '#14161f', light: '#f3ead6' },
  },
  flocc: {
    layout: 'wide',
    head: twoPart('flocc'),
    blurb: lede,
    Scene: FloccScene,
    page: { dark: '#163a63', light: '#f3efe4' },
  },
  glowup: {
    layout: 'wide',
    head: (t) => <>glowup<span>{t('portfolio.cover.glowup.headEnd')}</span></>,
    // The description opens "A mod for Claude Code:", which the headline already says.
    blurb: (p) => p.description.slice(p.description.indexOf(': ') + 2),
    Scene: GlowupScene,
  },
  veil: {
    layout: 'band',
    head: () => <>Veil<span lang="ja">帳</span></>,
    blurb: lede,
    Scene: VeilScene,
    page: { dark: '#1a1a1a', light: '#1a1a1a' },
  },
}
