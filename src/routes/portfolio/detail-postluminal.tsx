import { useEffect, useRef } from 'react'
import { TLink } from '../../components/page-transition'
import { prefersReducedMotion } from '../../lib/motion'
import { useLocalePath } from '../../i18n/use-locale-path'
import { wins } from '../../content/wins'
import type { LayoutProps } from './layouts'
import './postluminal.css'

const SPEC = [
  ['base model', 'Ministral 3 8B'],
  ['method', 'LoRA SFT with Halo'],
  ['training rows', '5,610'],
  ['grader', 'rendered, pixel match'],
  ['hardware', '1 × H100'],
  ['retries', 'up to 2, error fed back'],
  ['scope', 'single-pass fragment shaders'],
]

const STATS = [
  ['81.0%', 'of real shaders ported on the first try, up from 9.5%'],
  ['99.9%', 'of 1,800 fresh generator items'],
  ['5,610', 'training rows, each one rendered and checked'],
  ['3', 'placements in the Halo Competition'],
]

const PRIZES: Record<string, { cash: string; credits: string }> = {
  'Best use of Modal': { cash: '$3,000', credits: '$3,000 Modal credits' },
  'Best use of Nebius': { cash: '$3,000', credits: '$3,000 Nebius credits' },
  'Mistral post-training': { cash: '$1,000', credits: '$250 Mistral credits' },
}

/** Paints the document and the shared site footer black while a Postluminal page is mounted. */
export function usePostluminalSheet() {
  useEffect(() => {
    document.documentElement.classList.add('pl-sheet')
    return () => document.documentElement.classList.remove('pl-sheet')
  }, [])
}

// Sections that hold a figure get the wider column.
const WIDE = new Set(['see-it', 'how-it-works', 'results'])

export function Arrow({ out = false }: { out?: boolean }) {
  return (
    <svg className="pl-arrow" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {out ? <path d="M1.5 7.5 7.5 1.5M3 1.5h4.5V6" /> : <path d="M1 4.5h7M5 1.5l3 3-3 3" />}
    </svg>
  )
}

// Real shaders the model ports on the first attempt, as rendered by the eval.
const WALL = [
  ['r-radiant-aurora-curtain', 'Aurora Curtain'],
  ['r-paper-swirl', 'Swirl'],
  ['r-radiant-bioluminescence', 'Bioluminescence'],
  ['r-rk-offset-circles', 'Offset Circles'],
  ['r-radiant-fluid-amber', 'Fluid Amber'],
  ['r-paper-mesh-gradient', 'Mesh Gradient'],
  ['r-radiant-magnetic-field', 'Magnetic Field'],
  ['r-radiant-sequin-wave', 'Sequin Wave'],
  ['r-paper-neuro-noise', 'Neuro Noise'],
  ['r-radiant-shifting-veils', 'Shifting Veils'],
  ['r-rk-hsv-experiment-2', 'HSV Experiment 2'],
  ['r-radiant-scream-wave', 'Scream Wave'],
  ['r-paper-simplex-noise', 'Simplex Noise'],
  ['r-radiant-silk-groove', 'Silk Groove'],
  ['r-rk-simple-geometry', 'Simple Geometry'],
  ['r-rk-loading-circle', 'Loading Circle'],
]

const SOURCES = [
  ['Radiant by Paul Bakaus, MIT', 'https://github.com/pbakaus/radiant'],
  ['Paper Shaders, Apache-2.0', 'https://github.com/paper-design/shaders'],
  ['ShaderEditor examples by Robert Kossessa, MIT', 'https://github.com/Robert-K/ShaderEditor-examples'],
]

function ShaderWall() {
  const grid = useRef<HTMLDivElement>(null)

  // Sixteen decoders at once is heavy, so a tile plays only while it is on screen.
  useEffect(() => {
    if (prefersReducedMotion() || !grid.current) return
    const watcher = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement
        if (entry.isIntersecting) void video.play().catch(() => {})
        else video.pause()
      }
    })
    grid.current.querySelectorAll('video').forEach((video) => watcher.observe(video))
    return () => watcher.disconnect()
  }, [])

  return (
    <>
      <div ref={grid} className="pl-wall">
        {WALL.map(([id, title]) => (
          <video key={id} muted loop playsInline preload="metadata" aria-label={`${title}, ported to Godot 4`}>
            <source src={`/assets/portfolio/postluminal/${id}.tile.mp4`} type="video/mp4" />
          </video>
        ))}
      </div>
      <p className="pl-sources">
        {SOURCES.map(([label, href]) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
      </p>
    </>
  )
}

function Laurel() {
  return (
    <svg viewBox="0 0 15 22" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 21C6 18 3 13 4 5" />
      <path d="M4.2 8.5C2.2 8 1.2 6.4 1.4 4.6 3.2 5 4.3 6.4 4.2 8.5ZM5 12.5C2.8 12.6 1.4 11.3 1 9.5c1.9-.1 3.4 1 4 3ZM6.8 16.2c-2.1.6-3.8-.3-4.6-2 1.8-.5 3.6.2 4.6 2ZM9.6 19.2c-1.9 1-3.8.5-5-1 1.7-.9 3.6-.6 5 1Z" />
    </svg>
  )
}

export default function Postluminal({ p, c }: LayoutProps) {
  const lp = useLocalePath()
  usePostluminalSheet()
  const win = wins.find((w) => w.id === 'halo-2026')
  const link = (label: string) => p.links.find((l) => l.label === label)?.href
  // The competition gets its own awards block below, so its prose section is not repeated.
  const sections = c.sections.filter((s) => s.id !== 'halo-competition')

  return (
    <div className="pl dark">
      <div className="pl-shell">
        <header className="pl-hero">
          <div className="pl-dots" aria-hidden="true" />
          <p className="pl-status">
            <i aria-hidden="true" />
            Shipped · Open weights · December 2026
          </p>
          <h1>Shadertoy shaders, ported to Godot 4 by an 8B model</h1>
          <div className="pl-actions">
            <a className="pl-pill" href={link('writeup')} target="_blank" rel="noreferrer">
              See the gallery <Arrow out />
            </a>
            <a className="pl-ghost" href={link('model')} target="_blank" rel="noreferrer">
              Get the model <Arrow out />
            </a>
            {win && (
              <TLink className="pl-ghost" to={lp(win.post)}>
                How it was built <Arrow />
              </TLink>
            )}
          </div>
          <dl className="pl-spec">
            {SPEC.map(([key, value]) => (
              <div key={key} style={{ display: 'contents' }}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="pl-stats">
          {STATS.map(([figure, caption]) => (
            <div key={caption}>
              <b>{figure}</b>
              <span>{caption}</span>
            </div>
          ))}
        </div>

        {sections.map((s) => (
          <section key={s.id} id={s.id} className="pl-section">
            <h2>{s.title}</h2>
            <div className={`pl-body${WIDE.has(s.id) ? ' pl-wide' : ''}`}>{s.body}</div>
            {s.id === 'see-it' && <ShaderWall />}
          </section>
        ))}

        {win && (
          <section id="halo-competition" className="pl-section">
            <h2>Three placements in the Halo Competition</h2>
            <div className="pl-body">
              <div className="pl-awards">
                {win.placements.map((placement) => (
                  <div key={placement.track} className="pl-award">
                    <span className="pl-place">
                      <Laurel />
                      {placement.place}
                      <Laurel />
                    </span>
                    <span>{placement.track}</span>
                    <span className="pl-money">{PRIZES[placement.track]?.cash}</span>
                    <span className="pl-money pl-credits">{PRIZES[placement.track]?.credits}</span>
                  </div>
                ))}
                <div className="pl-award pl-total">
                  <span />
                  <span>Total</span>
                  <span className="pl-money">$7,000</span>
                  <span className="pl-money pl-credits">$6,250 in credits</span>
                </div>
              </div>
              <p style={{ marginTop: 20 }}>
                <a href={win.proof.href} target="_blank" rel="noreferrer">
                  Official results
                </a>
              </p>
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
