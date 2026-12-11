import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { TLink } from './page-transition'
import { blips } from '../lib/blips'
import { useLocalePath } from '../i18n/use-locale-path'
import { useHydrated } from '../lib/use-hydrated'

// The lower bound is inclusive: posts published on consecutive days leave no
// date strictly between them, so a blip sharing the older post's date would
// render in no gap at all. The upper bound stays exclusive, which keeps that
// blip out of the gap below.
export function countBlipsBetween(after: string, before: string) {
  return blips.filter((b) => b.date < before && b.date >= after).length
}

// Inline blip indicator — bracket style with scramble effect
export function InlineBlipCount({ count }: { count: number }) {
  const [hovered, setHovered] = useState(false)
  const [displayText, setDisplayText] = useState(`${count} blip${count > 1 ? 's' : ''}`)
  const targetText = `${count} blip${count > 1 ? 's' : ''}`
  const chars = '░▒▓█▄▀■□'
  const lp = useLocalePath()

  useEffect(() => {
    if (!hovered) {
      setDisplayText(targetText)
      return
    }
    let iteration = 0
    const interval = setInterval(() => {
      setDisplayText(
        targetText
          .split('')
          .map((char, i) =>
            i < iteration ? char : char === ' ' ? ' ' : chars[Math.floor(Math.random() * chars.length)],
          )
          .join(''),
      )
      iteration += 0.5
      if (iteration >= targetText.length) clearInterval(interval)
    }, 40)
    return () => clearInterval(interval)
  }, [hovered, targetText])

  if (count === 0) return null

  return (
    <TLink
      to={lp('/blips')}
      className="group my-8 flex items-center justify-center"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="relative inline-flex items-center">
        {/* Noise texture overlay */}
        <span
          className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />
        <span className="text-amber-500/60 font-mono text-sm transition-colors group-hover:text-amber-500">[</span>
        <span className="relative px-2 font-mono text-[11px] uppercase tracking-widest text-amber-500 transition-all group-hover:text-amber-400">
          {displayText}
        </span>
        <span className="text-amber-500/60 font-mono text-sm transition-colors group-hover:text-amber-500">]</span>
      </span>
    </TLink>
  )
}

// Floating pill — portaled to body, scroll-tied parallax like SideFlourish
// `showFrom` is the breakpoint class that unhides the sign; pages with a right-hand column need a
// wider screen before the gutter has room for it.
export function FloatingPill({ showFrom = 'lg:block' }: { showFrom?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const hydrated = useHydrated()

  useEffect(() => {
    let current = 0
    let target = 0
    let rafId: number

    const onScroll = () => {
      target = window.scrollY * 0.08 // parallax factor
    }

    const tick = () => {
      current += (target - current) * 0.06 // lerp
      if (ref.current) {
        ref.current.style.transform = `translateY(${current}px)`
      }
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafId)
    }
  }, [])

  if (blips.length === 0 || !hydrated) return null

  return createPortal(
    <div ref={ref} className={`fixed right-6 top-1/3 z-40 hidden xl:right-10 ${showFrom}`}>
      <BlipsSign />
    </div>,
    document.body,
  )
}

// A lit sign board: "blips" in pink neon over the latest one, with a small "psst" arrow sign
// hung off its left edge (about 104px out, so leave that much room) pointing in. Dark boards in
// both themes, because neon reads as light only against dark.
export function BlipsSign({ className = '' }: { className?: string }) {
  const lp = useLocalePath()
  const latest = blips[0]
  if (!latest) return null

  return (
    <div className={className}>
      <TLink
        to={lp('/blips')}
        aria-label={`Blips: ${blips.length} short posts`}
        className="group relative block w-48 rotate-[1.5deg] rounded-[14px] bg-[#17141a] p-3.5 pb-3 shadow-[0_1px_2px_rgba(0,0,0,.2),0_14px_32px_-12px_rgba(0,0,0,.55)] ring-1 ring-white/10 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:rotate-0"
      >
        {/* mounting screws */}
        <span aria-hidden className="absolute left-2 top-2 size-1 rounded-full bg-white/25" />
        <span aria-hidden className="absolute right-2 top-2 size-1 rounded-full bg-white/25" />

        <span aria-hidden className="neon-pink neon-stutter block text-center font-['Caveat'] text-[34px] font-bold leading-none">
          blips
        </span>
        <span className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
          <span>latest</span>
          <span className="neon-gold">{blips.length}</span>
        </span>
        {latest?.text && <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/75">{latest.text}</p>}

        {/* The arrow sign: hangs off the left of the board, nudges toward it on hover. */}
        <span
          aria-hidden
          className="absolute -left-[104px] -top-7 flex -rotate-6 items-center gap-1 rounded-[10px] bg-[#17141a] px-2.5 py-1.5 ring-1 ring-white/10 shadow-[0_10px_24px_-12px_rgba(0,0,0,.6)] transition-transform duration-300 group-hover:translate-x-1.5"
        >
          <span className="neon-gold font-['Caveat'] text-lg font-bold leading-none">psst</span>
          <svg viewBox="0 0 36 16" className="h-4 w-9 fill-none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path className="neon-tube-pink" d="M2 4c8 0 14 2 20 8M22 12l1-6M22 12l-6-1" />
          </svg>
        </span>
      </TLink>
    </div>
  )
}
