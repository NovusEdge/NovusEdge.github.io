import { useEffect, useRef, useState, type ComponentType, type ReactNode, type RefObject } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import { Fig, FigPause, pace } from './kit'
import { JumpFootage } from './jump-footage'
import './fun.css'

// Names and values as they appear in Celeste's Source/Player/Player.cs. Speeds are px/s, y down.
const C = { JumpGraceTime: 0.1, UpwardCornerCorrection: 4, JumpSpeed: -105, VarJumpTime: 0.2, Gravity: 900, MaxFall: 160, MaxRun: 90 }
const FPS = 60
const SIZE = 8

// Ledge scene, in game px: the ledge ends at EDGE and the far platform starts at FAR. x is the
// player's left edge, because the player leaves the ground when its trailing edge passes the ledge;
// at MaxRun that makes x - EDGE a clock, 9 px per 0.1 s, and the time axis is drawn on it.
const EDGE = 30
const FAR = 78
const LEDGE = { scale: 3, ground: 176 }
const PRESS_FRAMES = [4, 8]

// ponytail: a jump held for the whole of VarJumpTime under plain gravity. Leaves out the half
// gravity near the apex and JumpHBoost; add them if the arc ever has to match the game frame for frame.
function leave(pressFrame: number) {
  const points = [[EDGE - 20, 0]]
  let [x, y, vy, hold] = [EDGE, 0, 0, 0]
  let press = [x, y]
  for (let frame = 0; y < 18; frame++) {
    points.push([x, y])
    if (frame === pressFrame) {
      press = [x, y]
      if (frame / FPS < C.JumpGraceTime) {
        vy = C.JumpSpeed
        hold = Math.round(C.VarJumpTime * FPS)
      }
    }
    if (hold > 0) hold--
    else vy = Math.min(C.MaxFall, vy + C.Gravity / FPS)
    x += C.MaxRun / FPS
    y += vy / FPS
    if (vy > 0 && y >= 0 && x + SIZE > FAR) {
      points.push([x, 0], [x + 10, 0])
      break
    }
  }
  const { scale, ground } = LEDGE
  // The path is the player's centre.
  const d = 'M' + points.map(([px, py]) => `${((px + SIZE / 2) * scale).toFixed(1)},${(ground + (py - SIZE / 2) * scale).toFixed(1)}`).join(' L')
  return { d, press: { x: press[0] * scale, y: ground + press[1] * scale }, at: (pressFrame / FPS).toFixed(2) }
}
const LEAVES = PRESS_FRAMES.map(leave)
const VERDICTS = [
  ['in the window', '→ it jumps'],
  ['too late', '→ it falls'],
]

// Corner scene, 5 units per game px. The player jumps straight up with its left side OVERLAP px
// under the block's corner. Player.cs then tries Position += (i, -1) for i = 1..UpwardCornerCorrection
// and takes the first that is free, so the shift is sideways and here equals the overlap.
const OVERLAP = 3
const CORNER = { scale: 5, ground: 220, blockLeft: 70, blockRight: 170, blockTop: 115, blockBottom: 140 }
const JUMP_HEIGHT = -C.JumpSpeed * C.VarJumpTime + C.JumpSpeed ** 2 / (2 * C.Gravity)

function CornerScene() {
  const { scale, ground, blockLeft, blockRight, blockTop, blockBottom } = CORNER
  const size = SIZE * scale
  const left = blockRight - OVERLAP * scale
  const cx = left + size / 2
  const hit = blockBottom + size / 2
  const d = `M${cx},${ground - size / 2} V${hit} L${cx + OVERLAP * scale},${hit - scale} V${(ground - size / 2 - JUMP_HEIGHT * scale).toFixed(1)}`
  const zone = C.UpwardCornerCorrection * scale
  return (
    <>
      <rect className="sp-box sp-tint-b" x="-2" y={ground} width="364" height="24" />
      <rect className="sp-box sp-tint-b" x={blockLeft} y={blockTop} width={blockRight - blockLeft} height={blockBottom - blockTop} />
      <rect className="sp-tint-a" x={blockRight - zone} y={blockTop} width={zone} height={blockBottom - blockTop} />
      <rect className="sp-line sp-dash" x={left} y={blockBottom} width={size} height={size} rx="3" />
      <path className="sp-line sp-faint sp-dash" d={d} />
      <path className="sp-line sp-stroke-a sp-heavy" d={`M${left},${blockBottom} H${blockRight}`} />
      <text x="8" y="20" className="sp-strong">
        UpwardCornerCorrection = {C.UpwardCornerCorrection}
      </text>
      <text x="8" y="36" className="sp-soft sp-small">
        up to {C.UpwardCornerCorrection} px sideways
      </text>
      <text x={blockLeft + 4} y={blockTop - 7} className="sp-soft sp-small">
        ceiling
      </text>
      <text x={blockRight - zone - 4} y={blockBottom - 8} textAnchor="end" className="sp-small">
        {C.UpwardCornerCorrection} px
      </text>
      <text x={left - 8} y={blockBottom + 20} textAnchor="end" className="sp-soft">
        without the nudge
      </text>
      <text x={left - 8} y={blockBottom + 36} textAnchor="end" className="sp-soft">
        the jump ends here
      </text>
      <text x={blockRight + size + 8} y={blockBottom + 10}>
        clips by {OVERLAP} px
      </text>
      <text x={blockRight + size + 8} y={blockBottom + 26} className="sp-strong">
        → moved {OVERLAP} px over
      </text>
      <rect className="fun-player" x={-size / 2} y={-size / 2} width={size} height={size} rx="3" style={{ offsetPath: `path("${d}")` }} />
    </>
  )
}

function LedgeScene({ beat }: { beat: number }) {
  const { scale, ground } = LEDGE
  const size = SIZE * scale
  const edge = EDGE * scale
  const tick = C.JumpGraceTime * C.MaxRun * scale
  const { d, press, at } = LEAVES[beat]
  return (
    <>
      <rect className="sp-tint-a" x={edge} y="52" width={tick} height={ground - 52} />
      <rect className="sp-box sp-tint-b" x="-2" y={ground} width={edge + 2} height="70" />
      <rect className="sp-box sp-tint-b" x={FAR * scale} y={ground} width="130" height="70" />
      <text x="8" y={ground + 20} className="sp-soft sp-small">
        ledge
      </text>
      <text x={edge} y="14" className="sp-strong">
        JumpGraceTime = 0.1f
      </text>
      <text x="244" y="14" className="sp-soft sp-small">
        ≈ {Math.round(C.JumpGraceTime * C.MaxRun)} px at a run
      </text>
      <path className="sp-line" d={`M${edge},52 H${edge + tick * 3}` + [0, 1, 2, 3].map((i) => ` M${edge + tick * i},47 v10`).join('')} />
      {['0', '0.1', '0.2', '0.3'].map((label, i) => (
        <text key={label} x={edge + tick * i} y="40" textAnchor="middle">
          {label}
        </text>
      ))}
      <text x={edge + tick * 3 + 8} y="56" className="sp-soft sp-small">
        s after the ledge
      </text>
      {beat === 1 && <path className="sp-line sp-faint sp-dash" d={LEAVES[0].d} />}
      <path className="sp-line sp-dash" d={d} />
      <path className="sp-line" d={`M${press.x},52 V${press.y - size}`} />
      <rect className="sp-line sp-dash" x={press.x} y={press.y - size} width={size} height={size} rx="2" />
      <circle className="fun-dot" cx={press.x} cy="52" r="4" />
      {[`pressed ${at} s`, ...VERDICTS[beat]].map((line, i) => (
        <text key={line} x="354" y={72 + i * 16} textAnchor="end" className={i === 2 ? 'sp-strong' : undefined}>
          {line}
        </text>
      ))}
      <rect className="fun-player" x={-size / 2} y={-size / 2} width={size} height={size} rx="2" style={{ offsetPath: `path("${d}")` }} />
    </>
  )
}

const CELESTE_LABELS = [
  `A side view of a square player running off a ledge. A time axis starts at the ledge edge and its first 0.1 seconds are shaded: the grace window, JumpGraceTime = 0.1f. Jump is pressed at ${LEAVES[0].at} seconds, inside the window, with the player already in the air, and the jump still happens and carries it to the far platform.`,
  `The same ledge and the same 0.1 second window. Jump is pressed at ${LEAVES[1].at} seconds, just after the window closes, and nothing happens: the player falls into the gap.`,
  `A square player jumps straight up with its side ${OVERLAP} pixels under the corner of a ceiling block. Without correction the jump would end there. UpwardCornerCorrection = 4 lets the game shift the player sideways by up to 4 pixels, so it moves ${OVERLAP} pixels over and carries on up past the block.`,
]

const CELESTE_BEATS = ['pressed inside the 0.1 s grace window', 'pressed just after the window', 'corner correction']

function CelesteJump() {
  return (
    <Fig id="celeste-jump" ownPause>
      <div className="sp-panels">
        <div>
          <JumpFootage grace={C.JumpGraceTime} run={C.MaxRun} />
          <p className="sp-credit">
            Celeste © Maddy Makes Games. The coyote time GIF from Maddy Thorson's{' '}
            <a href="https://maddymakesgames.com/articles/celeste_and_forgiveness/" target="_blank" rel="noreferrer">
              Celeste &amp; Forgiveness
            </a>
            , with the 0.1 s window from the game's player code drawn over it.
          </p>
        </div>
        <div>
          <CornerClip />
          <p className="sp-beat jf-beat">
            her head clips the girder's corner and she's moved sideways past it, up to {C.UpwardCornerCorrection} px
          </p>
          <p className="sp-credit">The corner correction GIF from the same article.</p>
        </div>
      </div>
    </Fig>
  )
}

// The drawn version of the figure above. Point the 'celeste-jump' line in FUN_FIGURES at it to bring it back.
export function CelesteJumpDiagram() {
  return (
    <Fig
      id="celeste-jump"
      labels={CELESTE_BEATS}
      // The player's run takes 3.1 s from the start of a beat.
      ms={pace(CELESTE_BEATS, 3800)}
      caption="Two forgiveness tricks from Celeste's public player code: a jump still counts for 0.1 s after you run off the ledge, and the game nudges you up to 4 px sideways around a ceiling corner."
    >
      {(beat) => (
        // Keyed by beat so the player's one-shot run restarts when a beat comes round again.
        <div className="sp-fit fit-celeste">
          <svg key={beat} viewBox="0 0 360 240" role="img" aria-label={CELESTE_LABELS[beat]}>
            {beat === 2 ? <CornerScene /> : <LedgeScene beat={beat} />}
          </svg>
        </div>
      )}
    </Fig>
  )
}

const DIR = '/assets/blog/spatial/fun'

// Fig puts data-paused on the figure for the pause button, hover, focus and being off screen,
// so the video follows that attribute.
// The first change always comes: Fig sets the attribute as soon as it knows motion is allowed.
function useFollowFig(ref: RefObject<HTMLVideoElement | null>) {
  const [still, setStill] = useState(false)
  useEffect(() => {
    if (prefersReducedMotion()) return setStill(true)
    const video = ref.current!
    const fig = video.closest('figure')!
    // A rejected play() here is our own pause() landing mid-load.
    const observer = new MutationObserver(() => (fig.hasAttribute('data-paused') ? video.pause() : video.play().catch(() => {})))
    observer.observe(fig, { attributes: true, attributeFilter: ['data-paused'] })
    return () => observer.disconnect()
  }, [ref])
  return still
}

// A looping 960 × 540 clip from DIR (name.webm, name.mp4, name.webp poster) that pauses with its figure.
function LoopClip({ name, alt, className, videoClassName, children }: { name: string; alt: string; className: string; videoClassName?: string; children?: ReactNode }) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useFollowFig(ref)
  return (
    <div className={className}>
      {children}
      <video ref={ref} className={videoClassName} muted playsInline loop controls={still} preload="none" poster={`${DIR}/${name}.webp`} width="960" height="540" aria-label={alt}>
        <source src={`${DIR}/${name}.webm`} type="video/webm" />
        <source src={`${DIR}/${name}.mp4`} type="video/mp4" />
      </video>
    </div>
  )
}

// celeste-corner.webm/.mp4 is the whole corner correction GIF (images/4.gif) from Celeste & Forgiveness,
// scaled 1.5x with nearest neighbour; the poster is its frame 56, the first after the nudge.
function CornerClip() {
  return (
    <LoopClip
      className="jf sp-media"
      name="celeste-corner"
      alt="Madeline jumps straight up beside a steel girder hanging from the ceiling. Her head catches its bottom corner, the game shifts her a few pixels to the side, and she carries on up past it before dropping back to the snow."
    />
  )
}

function RunVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useFollowFig(ref)
  return (
    // Under reduced motion there is no pause button and nothing autoplays, so the native controls are the only way to watch it.
    <video
      ref={ref}
      className="fun-video"
      muted
      playsInline
      loop
      controls={still}
      preload="none"
      poster={`${DIR}/slop-platformer-poster.webp`}
      width="960"
      height="540"
      aria-label="The camera orbits the generated level, dressed in low-poly art: a knight at the foot of a stone staircase that leads to a landing and four identical stone platforms floating over a grass field ringed with trees, with a chest on the last one."
    >
      <source src={`${DIR}/slop-platformer.webm`} type="video/webm" />
      <source src={`${DIR}/slop-platformer.mp4`} type="video/mp4" />
    </video>
  )
}

// ori-bash.webm/.mp4 is 3.7 s of the Ginso Tree escape in Ori and the Blind Forest (4K no HUD Gameplay,
// DV96djbLi3M, from 0:46), a static 2x crop of the 4K frame, 960 × 540. Times are seconds of the clip and
// positions are px in its frame, read off frames every 0.1 s: the purple shot Ori is bashing, and the way
// the game's own white arrow points. The camera climbs while Ori aims, so each mark sits where the shot
// is at the middle of its window.
const BASHES = [
  { from: 0.25, to: 0.55, slow: [0.3, 0.6], ring: [345, 62], arrow: [364, 44, 414, 14], label: { x: 380, y: 78, side: 'right' } },
  { from: 1.3, to: 1.65, slow: [1.35, 1.7], ring: [634, 112], arrow: [622, 90, 572, 32], label: { x: 612, y: 146, side: 'right' } },
  { from: 2.55, to: 3.15, slow: [2.6, 3.2], ring: [324, 135], arrow: [332, 111, 360, 30], label: { x: 356, y: 122, side: 'right' } },
] as const
const RING = 24

function OriClip({ marks }: { marks: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const still = useFollowFig(ref)
  const [bash, setBash] = useState(-1)

  useEffect(() => {
    const video = ref.current!
    // The marks follow the frame the video shows. The clip runs at half speed through each Bash so
    // there is time to read them; requestVideoFrameCallback also fires on seeks while paused.
    const show = (t: number) => {
      setBash(BASHES.findIndex((b) => t >= b.from && t <= b.to))
      video.playbackRate = BASHES.some((b) => t >= b.slow[0] && t <= b.slow[1]) ? 0.5 : 1
    }
    let handle = 0
    const perFrame = 'requestVideoFrameCallback' in video
    const tick = (_now: number, frame?: VideoFrameCallbackMetadata) => {
      show(frame?.mediaTime ?? video.currentTime)
      handle = perFrame ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
    }
    handle = perFrame ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
    return () => (perFrame ? video.cancelVideoFrameCallback(handle) : cancelAnimationFrame(handle))
  }, [])

  return (
    <div className="sp-media fun-ori">
      <video
        ref={ref}
        className="fun-video"
        muted
        playsInline
        loop
        controls={still}
        preload="none"
        poster={`${DIR}/ori-bash.webp`}
        width="960"
        height="540"
        aria-label="Ori, a small white spirit, climbs a dark shaft in the Ginso Tree with nothing to stand on. Glowing purple shots fall towards Ori, and three times in a row Ori latches onto one and Bashes off it, launching up and to the right, then up and to the left, then straight up."
      >
        <source src={`${DIR}/ori-bash.webm`} type="video/webm" />
        <source src={`${DIR}/ori-bash.mp4`} type="video/mp4" />
      </video>
      <div className="fun-ori-marks" data-bash={marks ? bash : -1} aria-hidden="true">
        <svg viewBox="0 0 960 540">
          <defs>
            <marker id="fun-ori-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 Z" />
            </marker>
          </defs>
          {BASHES.map((b, i) => (
            <g key={i} data-n={i}>
              <circle cx={b.ring[0]} cy={b.ring[1]} r={RING} />
              <path d={`M${b.arrow[0]},${b.arrow[1]} L${b.arrow[2]},${b.arrow[3]}`} markerEnd="url(#fun-ori-head)" />
            </g>
          ))}
        </svg>
        {BASHES.map((b, i) => (
          <span key={i} data-n={i} className={`jf-label fun-ori-label fun-ori-label--${b.label.side}`} style={{ left: `${b.label.x / 9.6}%`, top: `${b.label.y / 5.4}%` }}>
            Bash off its shot
          </span>
        ))}
      </div>
      <div className="fun-ori-gone" data-on={!marks ? '' : undefined} aria-hidden="true">
        no enemy, no shots, no way up
      </div>
    </div>
  )
}

const SLOP_BEATS = ['both climb to a goal', 'ours: identical blocks, every jump passes its check', "Ori: the way up is the enemy's own shots", 'take the enemy out and that route is gone']

function SlopPlatformer() {
  return (
    <Fig
      id="slop-platformer"
      labels={SLOP_BEATS}
      ms={pace(SLOP_BEATS, 2800)}
      ownPause
    >
      {(beat) => (
        <div className="sp-panels fun-slop" data-beat={beat}>
          <div>
            <div className="sp-media fun-ours">
              <FigPause />
              <RunVideo />
            </div>
            <p className="sp-credit">The level my abstract-actions run built, same layout, dressed up for this post.</p>
          </div>
          <div>
            <OriClip marks={beat !== 3} />
            <p className="sp-credit">
              The Ginso Tree in Ori and the Blind Forest, where the way up is the enemy's own projectiles. © Microsoft
            </p>
          </div>
        </div>
      )}
    </Fig>
  )
}

type Panel = { name: string; alt: string; credit: string }

// Two looping clips side by side; the pause button sits on the first.
function ClipPair({ id, panels }: { id: string; panels: [Panel, Panel] }) {
  return (
    <Fig id={id} ownPause>
      <div className="sp-panels">
        {panels.map((p, i) => (
          <div key={p.name}>
            <LoopClip className="sp-media fun-clip" videoClassName="fun-video" name={p.name} alt={p.alt}>
              {i === 0 && <FigPause />}
            </LoopClip>
            <p className="sp-credit">{p.credit}</p>
          </div>
        ))}
      </div>
    </Fig>
  )
}

// totk-attach and totk-raft are cut from Nintendo of America's "Mr. Aonuma Gameplay Demonstration"
// (28 March 2023) at 8:28 and 8:51.5, cropped above the ULTRAHAND banner that sits over every frame.
const TotkUltrahand = () => (
  <ClipPair
    id="totk-ultrahand"
    panels={[
      {
        name: 'totk-attach',
        alt: 'Link lifts a fan with Ultrahand, its outline glowing green, and holds it against two logs on the shore. The game marks where the fan will join the logs and glues it there.',
        credit: "Ultrahand: hold a fan against the logs, and the game shows where it'll join and glues it there.",
      },
      {
        name: 'totk-raft',
        alt: 'The finished raft, two logs with two fans glued to the back, pushes itself across the water with Link standing on it.',
        credit: 'The finished build drives. © Nintendo',
      },
    ]}
  />
)

// Both clips are the gameplay demo inside Nintendo's GDC 2017 talk (GDC's upload, QyMsF31NdNc) at 41:52 and 42:03,
// cropped to the slide area; the red handwriting is Nintendo's own.
const BotwChemistry = () => (
  <ClipPair
    id="botw-chemistry"
    panels={[
      {
        name: 'botw-fire',
        alt: "Link lights a torch at a campfire and holds it to the grass beside a big wooden crate. The grass and the crate's side catch fire, and red handwriting circles the torch and the flames: Fire Element.",
        credit: 'Rule 1: a torch lit at the campfire sets the grass and the crate burning.',
      },
      {
        name: 'botw-rain',
        alt: "Rain starts while the crate is burning, the flames shrink and go out, and red handwriting reads: Rain = Water Element.",
        credit: "Rule 2: then rain puts the fire out. From Nintendo's GDC 2017 talk, handwriting theirs. © Nintendo",
      },
    ]}
  />
)

// tps-level.webp is the Godot docs' "first look at the editor" screenshot (CC BY 3.0), resized to 1600 wide.
// The node counts come from the tps-demo repo's level scene files, instanced scenes counted once.
const TpsLevel = () => (
  <Fig
    id="tps-level"
    ownPause
    caption="Godot's TPS Demo level in the editor, with collision shapes and light gizmos drawn over it. Its scene files alone define 778 nodes, 642 of them collision shapes, and that's before the meshes inside its imported models."
  >
    <div className="sp-media fun-clip">
      <img
        src={`${DIR}/tps-level.webp`}
        alt="The Godot editor with the TPS Demo level open: a reactor room packed with machinery and catwalks, covered in blue collision wireframes and light gizmos, beside a scene tree that runs past the bottom of its panel."
        width="1600"
        height="848"
        loading="lazy"
      />
    </div>
    <p className="sp-credit">Screenshot from the Godot docs, CC BY 3.0. TPS Demo by Juan Linietsky and Fernando Miguel Calabró, CC BY 3.0.</p>
  </Fig>
)

// Two Godot clips side by side with labels over them. Label anchors are px in the 960 × 540 frame and stay up
// for the whole clip, so each one must sit on something that holds still for all of it.
type Label = { text: ReactNode; x: number; y: number; align?: 'mid' | 'left' }
type Clip = { name: string; alt: string; labels: Label[] }

function LabelledPair({ id, caption, clips }: { id: string; caption: string; clips: Clip[] }) {
  return (
    <Fig id={id} ownPause caption={caption}>
      <div className="sp-panels">
        {clips.map((clip, i) => (
          <LoopClip key={clip.name} className="sp-media fun-clip" videoClassName="fun-video" name={clip.name} alt={clip.alt}>
            {i === 0 && <FigPause />}
            {clip.labels.map((l, n) => (
              <span key={n} aria-hidden="true" className={`jf-label fun-clip-label${l.align ? ` jf-label--${l.align}` : ''}`} style={{ left: `${l.x / 9.6}%`, top: `${l.y / 5.4}%` }}>
                {l.text}
              </span>
            ))}
          </LoopClip>
        ))}
      </div>
    </Fig>
  )
}

// seq-before/seq-after are rendered from ~/Projects/Personal/godot-seqbreak-figure (render.sh): same room and
// inputs, only the platform's x differs, 230 against 262 px (half a 64 px tile). Anchors come from that
// project's RESULT.md; the dotted arc and its end mark are drawn for the whole clip.
const GATE: Label = { text: <>meant to need<br />the double jump</>, x: 636, y: 268 }
const SEQ: Clip[] = [
  {
    name: 'seq-before',
    alt: 'A small cave room. The player runs, jumps off a bright platform toward a ledge on the right and falls just short, under a dotted arc that ends in a red cross below the ledge. They land by a red boss door. A double-jump mark sits on the ledge and on a pickup behind the boss.',
    labels: [{ text: 'before', x: 24, y: 30 }, { text: 'falls short', x: 590, y: 262, align: 'left' }, GATE],
  },
  {
    name: 'seq-after',
    alt: 'The same room with the platform half a tile further right, its old position shown as a dashed outline. The same jump now lands on the ledge, the dotted arc ends in a gold ring, and the player runs off into the upper caves above the boss room.',
    labels: [{ text: 'after', x: 24, y: 30 }, { text: 'half a tile', x: 247, y: 474, align: 'mid' }, { text: 'makes it', x: 600, y: 196, align: 'left' }, GATE],
  },
]

const SeqBreak = () => <LabelledPair id="seq-break" caption="Same room, same inputs. The only change is the platform, half a tile closer to the wall." clips={SEQ} />

// stealth-shadow/stealth-torch are rendered from ~/Projects/Personal/godot-stealth-figure (render.sh): the
// level-design agent's layout_v2 dressed with KayKit, same paths and patrol, the torch is the only change.
// The room labels sit in the empty dark above the vault and below the guard room.
const ROOMS: Label[] = [{ text: 'vault', x: 640, y: 62, align: 'mid' }, { text: 'guard room', x: 860, y: 478, align: 'mid' }]
const STEALTH: Clip[] = [
  {
    name: 'stealth-shadow',
    alt: 'An isometric dungeon at night: a hall, a vault and a guard room. Moonlight comes over a row of stacked crates and leaves a strip of shadow along them. The player walks the strip to the vault gate while a guard’s sight cone sweeps over him with no reaction.',
    labels: [{ text: 'no torch', x: 24, y: 30 }, ...ROOMS],
  },
  {
    name: 'stealth-torch',
    alt: 'The same level with a torch on a stone pillar in the crate row. Its light covers the shadow strip. When the guard’s cone reaches the player it turns amber under a question mark, then red under an exclamation mark, and alarm lamps light up in the vault and then the guard room.',
    labels: [{ text: 'torch added', x: 24, y: 30 }, ...ROOMS],
  },
]

const StealthLight = () => (
  <LabelledPair
    id="stealth-light"
    caption="Same level, same patrol. Without the torch the guard’s cone passes over the player in the crates’ shadow. With it the guard goes from ? to !, and the alarm reaches the vault and the guard room."
    clips={STEALTH}
  />
)

// hk-skip is Blair5414's "Mantis Village Fireball Skip" (a0Cz_yEwroI) from 0.3 s, uncropped.
function HkSkip() {
  return (
    <Fig id="hk-skip" ownPause>
      <LoopClip
        className="sp-media fun-clip"
        videoClassName="fun-video"
        name="hk-skip"
        alt="The knight drops down a shaft in Hollow Knight's Mantis Village and casts a white fireball to the right twice in mid-air. Each cast stalls the fall and pushes the knight back to the left, and it lands on a ledge to the left of the shaft."
      >
        <FigPause />
      </LoopClip>
      <p className="sp-credit">A fireball skip in Mantis Village. © Team Cherry</p>
    </Fig>
  )
}

export const FUN_FIGURES: Record<string, ComponentType> = {
  'hk-skip': HkSkip,
  'seq-break': SeqBreak,
  'stealth-light': StealthLight,
  'celeste-jump': CelesteJump,
  'slop-platformer': SlopPlatformer,
  'totk-ultrahand': TotkUltrahand,
  'botw-chemistry': BotwChemistry,
  'tps-level': TpsLevel,
}
