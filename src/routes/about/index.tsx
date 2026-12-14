import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Meta } from '../../lib/meta'
import { Rule, SectionNumber, JPLabel, RegMarks } from '../../components/motifs'
import { TLink } from '../../components/page-transition'
import { ArrowRight, Github, Globe } from '../../components/icons'
import DecryptedText from '../../components/react-bits/DecryptedText'
import { projects, type Project } from '../../content/projects'
import { revealCards } from '../../lib/reveals'
import { useLocalePath } from '../../i18n/use-locale-path'
import { StagePet } from '../../components/pet/stage-pet'
import { BlipsSign, FloatingPill } from '../../components/inline-blips'
import { LangMark } from '../../components/project-header'
import gsap from 'gsap'
import { prefersReducedMotion } from '../../lib/motion'

const building = projects.filter((p) => p.phase === 'building')

const PHOTOS = [
  { src: '/photos/profile1.JPG', alt: 'Aliasgar Khimani holding a big red plush bear', aspect: 'aspect-square', focus: '50% 40%', tilt: 'md:-rotate-2' },
  { src: '/photos/profile5.JPG', alt: 'Aliasgar Khimani reading a printout', aspect: 'aspect-[4/5]', focus: '50% 30%', tilt: 'md:rotate-[1.5deg]' },
  { src: '/photos/profile6.jpg', alt: 'Aliasgar Khimani in a beanie, headphones round the neck', aspect: 'aspect-[4/5]', focus: '50% 25%', tilt: 'md:-rotate-1' },
]

const DOSSIER_KEYS = [
  { keyI18n: 'about.dossier.codingSince', val: '2013' },
  { keyI18n: 'about.dossier.based', valI18n: 'about.dossier.basedVal' },
  { keyI18n: 'about.dossier.timeZone', val: 'EET (UTC+2/+3)' },
  { keyI18n: 'about.dossier.focus', valI18n: 'about.dossier.focusVal' },
  { keyI18n: 'about.dossier.stack', langs: ['Python', 'Go', 'TypeScript'] },
  { keyI18n: 'about.dossier.status', valI18n: 'about.dossier.statusVal', redacted: true },
]

const PRINCIPLE_KEYS = [
  'about.principles.1',
  'about.principles.2',
  'about.principles.3',
  'about.principles.4',
  'about.principles.5',
]

// Asleep in the corner. The pointer wakes it (the wake clip is the transition) and it sits up while you stay.
// Stroking it back and forth, clicking or pressing Enter is petting: it plays its happy clip and hearts float up.
// When you leave it curls round for a moment before going back to sleep.
const STROKE_PX = 90

function NappingStoat() {
  const { t } = useTranslation()
  const [clip, setClip] = useState('sleep')
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([])
  const settle = useRef<number | undefined>(undefined)
  const stroke = useRef({ lastX: 0, travelled: 0 })
  const nextHeart = useRef(0)
  useEffect(() => () => window.clearTimeout(settle.current), [])

  const wake = (e: PointerEvent<HTMLButtonElement>) => {
    window.clearTimeout(settle.current)
    stroke.current = { lastX: e.clientX, travelled: 0 }
    setClip((c) => (c === 'sleep' || c === 'curl' ? 'wake' : c))
  }
  const doze = () => {
    window.clearTimeout(settle.current)
    setClip('curl')
    settle.current = window.setTimeout(() => setClip('sleep'), 1400)
  }
  const pet = () => {
    setClip('happy')
    const id = nextHeart.current++
    setHearts((h) => [...h, { id, x: 25 + Math.random() * 50 }])
    window.setTimeout(() => setHearts((h) => h.filter((heart) => heart.id !== id)), 1300)
  }
  const strokeMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = stroke.current
    s.travelled += Math.abs(e.clientX - s.lastX)
    s.lastX = e.clientX
    if (s.travelled < STROKE_PX) return
    s.travelled = 0
    pet()
  }

  return (
    <button
      type="button"
      aria-label={t('about.petStoat')}
      className="relative mt-auto self-end rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold max-md:hidden"
      onPointerEnter={wake}
      onPointerMove={strokeMove}
      onPointerLeave={doze}
      onClick={pet}
    >
      <StagePet clip={clip} scale={5} flip onEnd={() => setClip((c) => (c === 'wake' || c === 'happy' ? 'sit' : c))} />
      {hearts.map((h) => (
        <svg key={h.id} viewBox="0 0 7 6" shapeRendering="crispEdges" aria-hidden className="about-heart" style={{ left: `${h.x}%` }}>
          <path fill="#e2566f" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
        </svg>
      ))}
    </button>
  )
}

const BIO_LINK = 'text-charcoal underline decoration-gold/50 underline-offset-4 transition-colors hover:text-gold dark:text-bone'

const OSS = [
  { org: 'Microsoft', project: 'DeepSpeed', whatI18n: 'about.oss.deepspeed', prs: 'https://github.com/deepspeedai/DeepSpeed/pulls?q=author%3ANovusEdge' },
  { org: 'The AI Alliance', project: 'Tapestry', whatI18n: 'about.oss.tapestry', prs: 'https://github.com/The-AI-Alliance/tapestry/pulls?q=author%3ANovusEdge' },
  { org: 'Microsoft', project: 'LightGBM', whatI18n: 'about.oss.lightgbm', prs: 'https://github.com/microsoft/LightGBM/pulls?q=author%3ANovusEdge' },
  { org: 'ROS-Industrial', project: 'ROSIN', whatI18n: 'about.oss.rosin', prs: null },
]

function iconFor(href: string) {
  if (href.includes('github.com')) return Github
  return Globe
}

// Three stills stacked down the right of the bio, each tipped a little so the column reads as
// prints laid on the page rather than a gallery. On phones they sit in a row under the bio.
function PhotoStack() {
  const root = useRef<HTMLDivElement>(null)

  // The prints drop onto the page one after another and settle into their tilt. GSAP owns `transform` here while the Tailwind tilt and hover use
  // the separate `rotate`/`scale` properties, so the two never fight; that is also why the
  // transition below lists rotate and scale and not transform.
  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const prints = el.querySelectorAll('[data-print]')
    const tl = gsap.timeline({ delay: 0.25 })
    tl.from(prints, {
      y: -48,
      rotation: (i) => (i % 2 ? 9 : -9),
      scale: 1.08,
      opacity: 0,
      duration: 0.9,
      ease: 'back.out(1.6)',
      stagger: 0.16,
    })
    return () => {
      tl.kill()
      gsap.set(prints, { clearProps: 'transform,opacity' })
    }
  }, [])

  return (
    // order-first: on phones the photos lead, ahead of six paragraphs of bio.
    <div ref={root} className="order-first md:order-none">
      <div className="flex gap-3 md:flex-col md:gap-5 md:pt-1">
        {PHOTOS.map((p, i) => (
          <figure
            key={p.src}
            data-print
            className={`relative min-w-0 flex-1 overflow-hidden rounded-[10px] border border-charcoal/10 shadow-[0_10px_24px_-14px_rgba(26,26,26,.45)] transition-[rotate,scale,box-shadow] duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:rotate-0 hover:scale-[1.03] hover:shadow-[0_18px_36px_-16px_rgba(26,26,26,.55)] md:flex-none dark:border-bone/10 ${p.tilt}`}
          >
            <img src={p.src} alt={p.alt} loading={i === 0 ? 'eager' : 'lazy'} className={`w-full object-cover ${p.aspect}`} style={{ objectPosition: p.focus }} />
          </figure>
        ))}
      </div>
    </div>
  )
}

function FeaturedCard({ p }: { p: Project }) {
  const angle = (p.slug.charCodeAt(0) * 37 + p.slug.charCodeAt(1) * 17) % 360
  const char = p.jp || p.title[0].toUpperCase()

  return (
    <div
      data-card
      className="relative flex h-64 flex-col justify-between overflow-hidden rounded border border-charcoal/10 bg-bone-tint/20 p-6 dark:border-bone/10 dark:bg-charcoal-tint/20"
    >
      <RegMarks />
      <div
        className="absolute inset-0 flex items-center justify-center opacity-[0.07] dark:opacity-[0.05]"
        style={{ background: `linear-gradient(${angle}deg, var(--gold) 0%, transparent 70%)` }}
      >
        <span className="select-none font-display text-[6rem] font-black">{char}</span>
      </div>

      <div className="relative">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/50 dark:text-bone/50">
          <span className="rounded border border-gold/50 px-1.5 py-0.5 text-gold">{p.phase}</span>
          <span>{p.year}</span>
          {p.lang && <span>{p.lang}</span>}
        </div>
        <h3 className="mt-3 flex items-baseline gap-2 font-display text-2xl font-black text-charcoal dark:text-bone">
          {p.title}
          {p.jp && <span className="font-display text-sm font-normal text-charcoal/25 dark:text-bone/25">{p.jp}</span>}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/70 dark:text-bone/70">{p.description}</p>
      </div>

      <div className="relative flex flex-wrap items-center gap-2">
        {p.links.map((l) => {
          const Icon = iconFor(l.href)
          return (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-charcoal/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-charcoal/70 transition-colors hover:border-gold hover:text-gold dark:border-bone/15 dark:text-bone/70"
            >
              <Icon className="h-3.5 w-3.5" /> {l.label}
            </a>
          )
        })}
      </div>
    </div>
  )
}

const PROJECTS_PER_PAGE = 4
const TOTAL_PAGES = Math.ceil(building.length / PROJECTS_PER_PAGE)

// The same page serves `/` and `/about`: at the root it is titled with the name (the site's
// default <title> and home description, which the prerender tests pin) instead of "About".
export default function AboutPage({ home = false }: { home?: boolean }) {
  const { t } = useTranslation()
  const scope = useRef<HTMLElement>(null)
  const [projectPage, setProjectPage] = useState(0)
  const lp = useLocalePath()
  const pageItems = building.slice(projectPage * PROJECTS_PER_PAGE, (projectPage + 1) * PROJECTS_PER_PAGE)

  useEffect(() => revealCards(scope.current), [])

  return (
    <>
      {home ? (
        <Meta description="Aliasgar Khimani (NovusEdge): a founding-style engineer taking agent systems from research idea to shipped product. Projects, papers and writing from Finland." />
      ) : (
        <Meta title={`${t('about.title')} · NovusEdge`} description="Aliasgar Khimani (NovusEdge), a founding-style engineer in Finland who takes agent systems from research idea to shipped product: Atelier, docket, folo, sundial, and open-source Claude Code tools." />
      )}
      <section ref={scope} className="relative mx-auto max-w-6xl px-6 pb-24 pt-36 lg:px-10">

        {/* 00 - Header */}
        <div className="flex flex-col gap-6">
          <div className="relative flex items-end gap-6 sm:gap-8">
            <div className="min-w-0 pb-1">
              <SectionNumber n="00" label={home ? t('landing.tagline') : t('about.sectionLabel')} />
              <div className="relative mt-3 w-fit">
                <div className="absolute inset-y-0 -left-10 hidden flex-col items-center gap-2 lg:flex">
                  <JPLabel>私</JPLabel>
                  <span aria-hidden className="w-px flex-1 bg-gold/50" />
                </div>
                <h1 className="font-display text-5xl font-black text-charcoal dark:text-bone">
                  <DecryptedText text={home ? 'Aliasgar Khimani' : t('about.title')} speed={50} delay={100} />
                </h1>
              </div>
            </div>
            {/* -mb-10 cancels the header gap and the rule's margin, so the stoat naps on the rule. */}
            <div className="-mb-10 ml-auto hidden self-end md:block">
              <NappingStoat />
            </div>
          </div>
          <Rule className="mt-4" />
        </div>

        {/* 01 - Bio + Photos + Dossier */}
        <div className="mt-12 grid gap-10 md:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-14">
          <div data-card className="max-w-3xl space-y-4 text-lg leading-relaxed text-charcoal/80 dark:text-bone/80">
            <p>
              <Trans i18nKey="about.bio.intro" components={{ strong: <strong className="text-charcoal dark:text-bone" /> }} />
            </p>
            <p>{t('about.bio.projects')}</p>
            <p>
              <Trans i18nKey="about.bio.fork" components={{ thm: <a href="https://tryhackme.com/p/NovusEdge" className={BIO_LINK} /> }} />
            </p>
            <p>{t('about.bio.finland')}</p>
            <p>
              <Trans
                i18nKey="about.bio.building"
                components={{
                  atelier: <a href="https://atelier.tngl.sh/" target="_blank" rel="noopener noreferrer" className={BIO_LINK} />,
                  docket: <TLink to={lp('/portfolio/docket')} className={BIO_LINK} />,
                  folo: <TLink to={lp('/portfolio/folo')} className={BIO_LINK} />,
                  sundial: <TLink to={lp('/portfolio/sundial')} className={BIO_LINK} />,
                }}
              />
            </p>
            <p>
              <Trans
                i18nKey="about.bio.shipping"
                components={{
                  glowup: <a href="https://glowup.khimani.dev/" className={BIO_LINK} />,
                  drygate: <a href="https://github.com/NovusEdge/drygate" className={BIO_LINK} />,
                  curt: <a href="https://github.com/NovusEdge/curt" className={BIO_LINK} />,
                }}
              />
            </p>
            <p>
              <Trans
                i18nKey="about.bio.research"
                components={{ papers: <TLink to={lp('/research')} className="italic text-charcoal hover:text-gold dark:text-bone" /> }}
              />
            </p>
          </div>
          <PhotoStack />
        </div>

        {/* Dossier strip */}
        <div data-card className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-y border-charcoal/10 py-4 font-mono text-sm dark:border-bone/10">
          {DOSSIER_KEYS.map((d) => (
            <span key={d.keyI18n} className="inline-flex items-center gap-1.5 text-charcoal/60 dark:text-bone/60">
              <span className="text-charcoal/40 dark:text-bone/40">{t(d.keyI18n)}:</span>
              {d.langs ? (
                <span className="inline-flex items-center gap-2">
                  {d.langs.map((l) => (
                    <LangMark key={l} lang={l} size="h-4 w-4" />
                  ))}
                </span>
              ) : (
                <span className={d.redacted ? 'text-gold' : ''}>{d.valI18n ? t(d.valI18n) : d.val}</span>
              )}
            </span>
          ))}
        </div>

        {/* 02 - Principles */}
        <div className="mt-12">
          <h2 data-card className="flex items-baseline gap-3">
            <span className="font-mono text-xs text-charcoal/40 dark:text-bone/40">01</span>
            <span className="font-mono text-sm font-semibold uppercase tracking-[0.3em] text-gold">{t('about.operatingPrinciples')}</span>
          </h2>
          <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {PRINCIPLE_KEYS.map((key, i) => (
              <li
                key={key}
                data-card
                className="group flex items-baseline gap-3 rounded-[12px] border border-charcoal/10 bg-charcoal/[0.02] px-4 py-3.5 transition-[border-color,translate,background-color] duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:bg-gold/[0.06] dark:border-bone/10 dark:bg-bone/[0.03]"
              >
                <span className="font-mono text-xs text-gold/80">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-balance font-display text-[15px] font-medium leading-snug text-charcoal/85 dark:text-bone/85">{t(key)}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* 03 - Building Now */}
        <div className="mt-16">
          <div data-card className="mb-6 flex items-baseline justify-between">
            <h2 className="flex items-baseline gap-3">
              <span className="font-mono text-xs text-charcoal/40 dark:text-bone/40">02</span>
              <span className="font-mono text-sm font-semibold uppercase tracking-[0.3em] text-gold">{t('about.buildingNow')}</span>
            </h2>
            <TLink
              to={lp('/portfolio')}
              className="group inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.2em] text-charcoal/60 transition-colors hover:text-gold dark:text-bone/60"
            >
              <span className="link-draw">{t('about.allProjects')}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </TLink>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {pageItems.map((p) => (
              <FeaturedCard key={p.slug} p={p} />
            ))}
          </div>
          {TOTAL_PAGES > 1 && (
            <div className="mt-6 flex justify-center gap-2">
              {Array.from({ length: TOTAL_PAGES }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setProjectPage(i)}
                  aria-label={t('about.page', { n: i + 1 })}
                  className={`h-2 rounded-full transition-all ${i === projectPage ? 'w-6 bg-gold' : 'w-2 bg-charcoal/20 hover:bg-charcoal/40 dark:bg-bone/20 dark:hover:bg-bone/40'}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Inline wherever the floating sign is hidden; right-aligned so its arrow has room. */}
        <BlipsSign className="mt-14 flex justify-end min-[1600px]:hidden" />

        {/* 04 - OSS */}
        <div className="mt-16">
          <h2 data-card className="flex items-baseline gap-3">
            <span className="font-mono text-xs text-charcoal/40 dark:text-bone/40">03</span>
            <span className="font-mono text-sm font-semibold uppercase tracking-[0.3em] text-gold">{t('about.openSource')}</span>
          </h2>
          <div className="mt-6 space-y-1">
            {OSS.map((o) => (
              <div
                key={o.project}
                data-card
                className="group flex items-center justify-between border-b border-charcoal/10 py-4 dark:border-bone/10"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-lg font-bold text-charcoal transition-colors group-hover:text-gold dark:text-bone">{o.project}</span>
                  <span className="text-sm text-charcoal/50 dark:text-bone/50">{o.org}</span>
                  <span className="hidden text-sm text-charcoal/40 sm:inline dark:text-bone/40">- {t(o.whatI18n)}</span>
                </div>
                {o.prs && (
                  <a
                    href={o.prs}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-mono text-sm text-charcoal/50 transition-colors hover:text-gold dark:text-bone/50"
                  >
                    <Github className="h-4 w-4" />
                    <span className="hidden sm:inline">{t('about.viewPRs')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 05 - CTA */}
        <a
          data-card
          href="#footer"
          onClick={(e) => {
            e.preventDefault()
            document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth' })
          }}
          className="group mt-20 flex items-center justify-between gap-6 rounded border border-gold/30 bg-gold/5 p-6 transition-colors hover:border-gold/70 hover:bg-gold/10"
        >
          <span className="text-lg text-charcoal/80 dark:text-bone/80">{t('about.cta')}</span>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-gold/50 px-4 py-2 font-mono text-sm text-gold transition-colors group-hover:bg-gold group-hover:text-charcoal">
            @
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </a>
      </section>
      {/* Only where the right gutter clears the photo column. */}
      <FloatingPill showFrom="min-[1600px]:block" />
    </>
  )
}
