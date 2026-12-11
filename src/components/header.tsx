import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { TNavLink } from './page-transition'
import { useLocalePath } from '../i18n/use-locale-path'
import { LocaleSwitcher } from './locale-switcher'
import { slab } from './surfaces'

// Shape taken from askfolo.com's nav: sentence-case links, the active page marked by a filled
// chip instead of a colour change, and the language picker as the filled pill.
// The paper pages in global.css restyle `header.fixed nav` and `header.fixed > div > div`,
// so the desktop bar stays a <nav> and the mobile bar stays two divs deep.

const links = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/about', key: 'nav.about' },
  { to: '/blog', key: 'nav.blog' },
  { to: '/portfolio', key: 'nav.portfolio' },
  { to: '/research', key: 'nav.research' },
  { to: '/stack', key: 'nav.stack' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-[9px] font-body font-medium leading-none transition-colors ${
    isActive
      ? 'bg-charcoal/[0.07] text-charcoal dark:bg-bone/10 dark:text-bone'
      : 'text-charcoal/65 hover:text-charcoal dark:text-bone/60 dark:hover:text-bone'
  }`

// Desktop links leave the chip to the sliding pills drawn behind them.
const barLinkClass = ({ isActive }: { isActive: boolean }) =>
  `relative rounded-[9px] font-body font-medium leading-none transition-colors duration-200 ${
    isActive ? 'text-charcoal dark:text-bone' : 'text-charcoal/65 hover:text-charcoal dark:text-bone/60 dark:hover:text-bone'
  }`

type Span = { left: number; width: number }

function spanOf(el: Element, nav: Element): Span {
  const box = el.getBoundingClientRect()
  return {
    left: box.left - nav.getBoundingClientRect().left,
    width: box.width,
  }
}

// Two pills behind the desktop links: one sits on the current page and slides when it changes,
// the other follows the pointer between links and slides back home when the pointer leaves.
function useNavPills(navRef: React.RefObject<HTMLElement | null>, routeKey: string) {
  const [active, setActive] = useState<Span | null>(null)
  const [hovered, setHovered] = useState<Span | null>(null)
  // The first measurement places the pill without sliding it in from the left edge.
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const measure = () => {
      const current = nav.querySelector('a[aria-current="page"]')
      setActive(current ? spanOf(current, nav) : null)
    }
    measure()
    const frame = requestAnimationFrame(() => setSettled(true))
    // Widths change with the locale and with web fonts arriving.
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [navRef, routeKey])

  const track = (e: React.PointerEvent<HTMLElement>) => {
    const link = (e.target as Element).closest('a')
    setHovered(link && navRef.current?.contains(link) ? spanOf(link, navRef.current) : null)
  }
  return { active, hovered, settled, track, clear: () => setHovered(null) }
}

function Pill({ span, className }: { span: Span | null; className: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute top-1/2 h-[33px] -translate-y-1/2 rounded-[9px] motion-reduce:transition-none ${className}`}
      style={span ? { left: span.left, width: span.width } : { opacity: 0 }}
    />
  )
}

function ThemeToggle() {
  const { t } = useTranslation()
  const [dark, setDark] = useState(false)
  // Some pages set or clear the class themselves after the header has mounted, so the glyph
  // follows the class instead of remembering what it was at mount.
  useEffect(() => {
    const check = () => setDark(document.documentElement.classList.contains('dark'))
    check()
    const observer = new MutationObserver(check)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [])

  return (
    <button
      aria-label={t('nav.themeToggle')}
      className="cursor-pointer rounded-[9px] px-2 py-[9px] font-display text-sm font-semibold leading-none text-charcoal/60 transition-colors hover:text-charcoal dark:text-bone/60 dark:hover:text-bone"
      onClick={() => {
        const isDark = document.documentElement.classList.toggle('dark')
        localStorage.theme = isDark ? 'dark' : 'light'
      }}
    >
      {/* Both glyphs share one grid cell and swap with a quarter turn. */}
      <span className="grid">
        <span
          className={`col-start-1 row-start-1 transition-[opacity,transform] duration-300 motion-reduce:transition-none ${dark ? 'rotate-0 opacity-100' : '-rotate-90 opacity-0'}`}
        >
          「日」
        </span>
        <span
          className={`col-start-1 row-start-1 transition-[opacity,transform] duration-300 motion-reduce:transition-none ${dark ? 'rotate-90 opacity-0' : 'rotate-0 opacity-100'}`}
        >
          「月」
        </span>
      </span>
    </button>
  )
}

export function Header() {
  const { t, i18n } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const lp = useLocalePath()
  const mobileRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const pills = useNavPills(navRef, `${location.pathname}|${i18n.language}`)
  const slide = pills.settled ? 'transition-[left,width,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]' : ''
  const hoverShown = pills.hovered !== null && pills.hovered.left !== pills.active?.left

  useEffect(() => setMenuOpen(false), [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (e: PointerEvent) => {
      if (!mobileRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <header className="fixed inset-x-4 top-3.5 z-50 md:left-1/2 md:right-auto md:-translate-x-1/2">
      <nav
        ref={navRef}
        onPointerMove={pills.track}
        onPointerLeave={pills.clear}
        className={`relative hidden h-[52px] items-center gap-0.5 pl-2 pr-2 md:flex ${slab}`}
      >
        <Pill
          span={pills.hovered ?? pills.active}
          className={`bg-charcoal/[0.04] dark:bg-bone/[0.06] ${slide} ${hoverShown ? 'opacity-100' : 'opacity-0'}`}
        />
        <Pill span={pills.active} className={`bg-charcoal/[0.07] dark:bg-bone/10 ${slide}`} />
        {links.map((l) => (
          <TNavLink key={l.to} to={lp(l.to)} end={l.end} className={(s) => `px-3 py-[9px] text-[15px] ${barLinkClass(s)}`}>
            {t(l.key)}
          </TNavLink>
        ))}
        <span aria-hidden className="mx-1.5 h-5 w-px bg-charcoal/10 dark:bg-bone/10" />
        <ThemeToggle />
        <span className="pl-1">
          <LocaleSwitcher />
        </span>
      </nav>

      <div ref={mobileRef} className="relative md:hidden">
        <div className={`flex h-[50px] items-center gap-1 pl-1.5 pr-[7px] ${slab}`}>
          <TNavLink to={lp('/')} end className={(s) => `mr-auto px-3 py-[9px] text-[15px] ${linkClass(s)}`}>
            {t('nav.home')}
          </TNavLink>
          <ThemeToggle />
          <LocaleSwitcher />
          <button
            type="button"
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className={`flex h-9 w-11 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-[10px] border transition-colors ${
              menuOpen ? 'border-transparent bg-charcoal/[0.07] dark:bg-bone/10' : 'border-charcoal/15 dark:border-bone/15'
            }`}
          >
            <span
              className={`h-[1.5px] w-4 rounded bg-charcoal transition-transform dark:bg-bone ${menuOpen ? 'translate-y-[3.25px] rotate-45' : ''}`}
            />
            <span
              className={`h-[1.5px] w-4 rounded bg-charcoal transition-transform dark:bg-bone ${menuOpen ? '-translate-y-[3.25px] -rotate-45' : ''}`}
            />
          </button>
        </div>

        {/* Always mounted so it can animate both ways; inert keeps the closed sheet out of the
            tab order and the accessibility tree. */}
        <nav
          inert={!menuOpen}
          className={`absolute inset-x-0 top-[calc(100%+8px)] flex origin-top flex-col gap-0.5 p-2 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${slab} ${
            menuOpen ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-2 scale-[0.97] opacity-0'
          }`}
        >
          {links.slice(1).map((l, i) => (
            <TNavLink
              key={l.to}
              to={lp(l.to)}
              style={{ transitionDelay: menuOpen ? `${60 + i * 35}ms` : '0ms' }}
              className={(s) =>
                `px-3.5 py-3.5 text-base transition-[opacity,transform,color,background-color] duration-300 motion-reduce:transition-none ${linkClass(s)} ${
                  menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
                }`
              }
            >
              {t(l.key)}
            </TNavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
