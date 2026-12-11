import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { useHydrated } from '../lib/use-hydrated'
import { filledButton, slab } from './surfaces'
import { Pause, Play } from './icons'
import { LiveWave, SeekWave } from './live-wave'

const SPEEDS = [1, 1.25, 1.5, 2]

function clock(seconds: number) {
  if (!Number.isFinite(seconds)) return '--:--'
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// The seek track, thumb and speed button follow audiocn's AudioPlayer
// (https://github.com/audiocn/ui, MIT, Copyright (c) 2026 OrcDev); the logic is this file's own.
// Portalled to body because the page-transition wrapper's transform would pin a
// fixed child to the article instead of the viewport.
// The accessibility, pet and contents buttons are fixed at bottom-6 in the corners (48px),
// so from sm up the bar sits centred between them, and on phones it rides above them.
export function ListenBar({ src, title }: { src: string; title: string }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(NaN)
  const [speed, setSpeed] = useState(1)
  const [buffered, setBuffered] = useState(0)
  const [peaks, setPeaks] = useState<number[] | null>(null)
  // Pointer or keyboard focus is on the progress bar or the seek wave above it.
  const [seeking, setSeeking] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  // While the thumb is dragged it must sit under the pointer, so the playback glide switches off.
  const [dragging, setDragging] = useState(false)
  const hydrated = useHydrated()

  // scripts/audio-peaks.mjs writes the bars beside the recording; without them seeking just
  // uses the progress bar.
  useEffect(() => {
    let live = true
    fetch(src.replace(/\.[^./]+$/, '.peaks.json'))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => live && Array.isArray(data) && setPeaks(data))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [src])

  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'khimani.dev' })
    return () => {
      navigator.mediaSession.metadata = null
    }
  }, [title])

  if (!hydrated) return null

  const known = Number.isFinite(duration) && duration > 0
  const percent = (value: number) => `${known ? Math.min(100, (value / duration) * 100) : 0}%`
  const progress = known ? Math.min(1, time / duration) : 0
  const seekTo = (fraction: number) => {
    if (audioRef.current && known) audioRef.current.currentTime = fraction * duration
  }
  const glide = dragging ? 'duration-0' : 'duration-200'
  const showSeekWave = seeking && peaks !== null && known
  const open = playing || showSeekWave
  const hoverFromTrack = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setHover(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)))
  }

  return createPortal(
    <div
      onPointerLeave={() => {
        setSeeking(false)
        setHover(null)
      }}
      className={`fixed inset-x-4 bottom-[5.25rem] z-40 flex flex-col p-2 sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[min(30rem,calc(100vw-10.5rem))] sm:-translate-x-1/2 ${slab}`}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onProgress={(e) => {
          const ranges = e.currentTarget.buffered
          if (ranges.length) setBuffered(ranges.end(ranges.length - 1))
        }}
      />

      {/* Opens above the controls while the narration plays (live wave) or while someone seeks
          (the whole recording's wave), and folds away otherwise. */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-[400ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          {/* Both waves stay mounted and cross-fade, so switching between them never pops and the
              live wave keeps its scrolled history. */}
          <div
            className={`relative mx-1.5 mb-2 mt-0.5 h-9 text-charcoal transition-transform duration-[400ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none dark:text-bone ${open ? 'translate-y-0' : 'translate-y-2'}`}
          >
            <LiveWave
              audio={audioRef}
              playing={playing}
              className={`absolute inset-0 block size-full transition-opacity duration-300 ${showSeekWave ? 'opacity-0' : 'opacity-100'}`}
            />
            {peaks && known && (
              <div
                className={`absolute inset-0 transition-[opacity,transform] duration-300 ease-out ${showSeekWave ? 'scale-y-100 opacity-100' : 'pointer-events-none scale-y-75 opacity-0'}`}
              >
                <SeekWave peaks={peaks} progress={progress} hover={hover} label={clock((hover ?? 0) * duration)} onHover={setHover} onSeek={seekTo} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex h-10 items-center gap-3">
        <button
          type="button"
          onClick={() => (playing ? audioRef.current?.pause() : audioRef.current?.play())}
          aria-label={playing ? 'Pause narration' : 'Play narration'}
          className={`relative grid size-10 shrink-0 place-items-center ${filledButton}`}
        >
          <Pause
            className={`col-start-1 row-start-1 size-3.5 transition-[opacity,transform] duration-200 ${playing ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
            strokeWidth={0}
          />
          <Play
            className={`col-start-1 row-start-1 ml-0.5 size-3.5 transition-[opacity,transform] duration-200 ${playing ? 'scale-50 opacity-0' : 'scale-100 opacity-100'}`}
            strokeWidth={0}
          />
        </button>

        <div
          onPointerEnter={() => setSeeking(true)}
          onPointerMove={hoverFromTrack}
          onFocus={() => setSeeking(true)}
          onBlur={() => setSeeking(false)}
          className="group/seek relative flex h-4 min-w-0 flex-1 items-center px-1.5"
        >
          <div className="relative h-1 w-full rounded-full bg-charcoal/10 dark:bg-bone/15">
            <div className="absolute inset-y-0 left-0 rounded-full bg-charcoal/15 dark:bg-bone/15" style={{ width: percent(buffered) }} />
            {/* timeupdate fires about four times a second; the short linear ease turns those steps
                and seek jumps into a glide. */}
            <div className={`absolute inset-y-0 left-0 rounded-full bg-charcoal transition-[width] ease-linear ${glide} motion-reduce:transition-none dark:bg-bone`} style={{ width: percent(time) }} />
            <div
              className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bone shadow-sm ring-1 ring-charcoal/15 transition-[box-shadow,left] ease-linear ${glide} motion-reduce:transition-none group-hover/seek:ring-4 group-has-[:focus-visible]/seek:ring-4 group-has-[:focus-visible]/seek:ring-gold/40 dark:bg-charcoal dark:ring-bone/25`}
              style={{ left: percent(time) }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={known ? duration : 0}
            step={1}
            value={time}
            disabled={!known}
            onChange={(e) => {
              if (audioRef.current) audioRef.current.currentTime = Number(e.target.value)
            }}
            onPointerDown={() => setDragging(true)}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            aria-label="Seek narration"
            aria-valuetext={`${clock(time)} of ${clock(duration)}`}
            className="absolute -inset-y-1.5 inset-x-0 w-full cursor-pointer opacity-0"
          />
        </div>

        <span className="shrink-0 font-mono text-xs tabular-nums text-charcoal/60 dark:text-bone/60">
          −{clock(known ? duration - time : NaN)}
        </span>

        <button
          type="button"
          onClick={() => {
            const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
            setSpeed(next)
            if (audioRef.current) audioRef.current.playbackRate = next
          }}
          aria-label={`Playback speed ${speed}×`}
          className="h-8 min-w-[3.25rem] shrink-0 cursor-pointer rounded-[9px] px-2 font-mono text-xs tabular-nums text-charcoal/70 transition-colors hover:bg-charcoal/[0.07] hover:text-charcoal dark:text-bone/70 dark:hover:bg-bone/10 dark:hover:text-bone"
        >
          {speed}×
        </button>
      </div>
    </div>,
    document.body,
  )
}
