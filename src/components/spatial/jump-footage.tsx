import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createTimeline } from 'animejs'
import { prefersReducedMotion } from '../../lib/motion'
import { FigPause, Swap } from './kit'
import './jump-footage.css'

const DIR = '/assets/blog/spatial/fun'

// celeste-coyote.webm/.mp4 is the coyote time GIF from Maddy Thorson's "Celeste & Forgiveness"
// (maddymakesgames.com/articles/celeste_and_forgiveness/, images/1.gif) from its frame 12, at its
// own frame timing, with frame 54, the first that shows jump dust, held for 3 s. The GIF itself shows
// each frame four times over around the ledge. The camera does not move, so the marks stay put.
// Times are seconds of the clip; positions are px in its 960 × 540 frame, read off the held frame.
const HOLD = 1.28
const GROW = [1.78, 2.98]
// The GIF is an unscaled crop of 1080p footage, 6 px per game px, and the clip scales it by 1.5.
const GAME_PX = 9
// The dust starts out as wide as her 8 px hitbox, so its left end is where her back foot was when
// she jumped. The bar sits a label's height under the dust: at phone width the labels are close to
// a third of the frame tall, and nearer than that the timer covers the dust.
const LEDGE = { end: 318, bar: 362, jump: 351 }
const ALT = 'Madeline, a small red-haired figure, rising just past the end of a rocky ledge over a pit of spikes, with a puff of white jump dust in the air beyond the edge where she jumped.'

const pct = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
  left: `${x / 9.6}%`,
  top: `${y / 5.4}%`,
  width: w === undefined ? undefined : `${w / 9.6}%`,
  height: h === undefined ? undefined : `${h / 5.4}%`,
})

// The resting state of every mark is its finished state, which is what the still shows.
function Marks({ on, grace, reach }: { on: boolean; grace: number; reach: number }) {
  return (
    <div className="jf-scene" data-on={on ? '' : undefined} aria-hidden="true">
      {/* Left of the rule: Madeline rises just to its right in the held frame. */}
      <i className="jf-rule" style={pct(LEDGE.end, 120, undefined, 310)} />
      <span className="jf-label jf-label--left" style={pct(LEDGE.end - 10, 150)}>
        ledge ends
      </span>
      <i className="jf-window" style={pct(LEDGE.end, LEDGE.bar, reach * GAME_PX, 14)} />
      <span className="jf-label" style={pct(LEDGE.end + reach * GAME_PX + 12, LEDGE.bar + 7)}>
        <b className="jf-timer">+{grace.toFixed(2)} s</b>
      </span>
      <i className="jf-dot" style={pct(LEDGE.jump, LEDGE.bar + 7)} />
      <span className="jf-label" style={pct(LEDGE.jump - 14, LEDGE.bar + 80)}>
        jumps here
      </span>
    </div>
  )
}

// `grace` is JumpGraceTime in seconds and `run` is MaxRun in game px per second.
export function JumpFootage({ grace, run }: { grace: number; run: number }) {
  const root = useRef<HTMLDivElement>(null)
  const ref = useRef<HTMLVideoElement>(null)
  const [still, setStill] = useState(false)
  const [step, setStep] = useState(0)
  const reach = grace * run
  const steps = ['Madeline runs off the end of a ledge', `she jumps after she's already left it, inside the ${grace} s window, which is ${reach} px at a run`]

  useEffect(() => {
    if (prefersReducedMotion()) return setStill(true)
    const video = ref.current!
    const fig = video.closest('.sp-fig')!
    const timer = root.current!.querySelector('.jf-timer')!

    // The overlay has no clock of its own: every frame the video shows seeks this to the same time.
    // The tween starts at 0 with a keyframe that waits, so a seek to any time, the loop back to the
    // start included, lands inside it. A tween that starts later leaves its mark untouched until then.
    const motion = createTimeline({ autoplay: false, defaults: { ease: 'linear' } }).add(
      root.current!.querySelector('.jf-window')!,
      {
        scaleX: [
          { from: 0, to: 0, duration: GROW[0] * 1000 },
          { to: 1, duration: (GROW[1] - GROW[0]) * 1000 },
        ],
      },
      0,
    )
    const show = (t: number) => {
      setStep(t >= HOLD ? 1 : 0)
      motion.seek(t * 1000)
      const grown = Math.min(1, Math.max(0, (t - GROW[0]) / (GROW[1] - GROW[0])))
      timer.textContent = `+${(grace * grown).toFixed(2)} s`
    }
    show(0)

    // requestVideoFrameCallback runs once per frame the video presents, seeks while paused included.
    // Without it the loop runs on every animation frame for as long as the figure is mounted.
    let handle = 0
    const perFrame = 'requestVideoFrameCallback' in video
    const tick = (_now: number, frame?: VideoFrameCallbackMetadata) => {
      show(frame?.mediaTime ?? video.currentTime)
      handle = perFrame ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
    }
    handle = perFrame ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)

    // Its own observer as well as data-paused: Fig sets that attribute an effect later than this
    // one runs, and a play() in that gap would start the download at page load.
    let seen = false
    const sync = () => {
      // The rejections are the browser blocking autoplay, which leaves the poster up, and our own pause() landing mid-load.
      if (seen && !fig.hasAttribute('data-paused')) video.play().catch(() => {})
      else video.pause()
    }
    const onScreen = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      sync()
    })
    onScreen.observe(video)
    const onPause = new MutationObserver(sync)
    onPause.observe(fig, { attributes: true, attributeFilter: ['data-paused'] })
    return () => {
      if (perFrame) video.cancelVideoFrameCallback(handle)
      else cancelAnimationFrame(handle)
      motion.revert()
      onScreen.disconnect()
      onPause.disconnect()
    }
  }, [grace])

  return (
    <div ref={root}>
      <div className="jf sp-media">
        {still ? (
          <img src={`${DIR}/celeste-coyote.webp`} alt={ALT} width="960" height="540" loading="lazy" />
        ) : (
          <video ref={ref} muted playsInline loop preload="none" poster={`${DIR}/celeste-coyote.webp`} width="960" height="540" aria-label={`A short clip that pauses on one frame: ${ALT}`}>
            <source src={`${DIR}/celeste-coyote.webm`} type="video/webm" />
            <source src={`${DIR}/celeste-coyote.mp4`} type="video/mp4" />
          </video>
        )}
        {/* The camera is still, so once the marks are up they stay up while she finishes the jump. */}
        <Marks on={still || step === 1} grace={grace} reach={reach} />
        <FigPause />
      </div>
      <p className="sp-beat jf-beat">{still ? steps[1] : <Swap show={step} options={steps} />}</p>
    </div>
  )
}
