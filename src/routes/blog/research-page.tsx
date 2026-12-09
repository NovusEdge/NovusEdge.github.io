import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { headingId } from '../../lib/blog-headings'
import { withSlash } from '../../i18n/paths'
import './research-page.css'

const FONTS = 'https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap'

// Numbered from a scan of the raw markdown because react-markdown does not
// promise the order its components render in.
function figureNumbers(md: string, figures: Record<string, ReactNode>): Map<string, number> {
  const order = new Map<string, number>()
  for (const m of md.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
    if (figures[m[1]] && !order.has(m[1])) order.set(m[1], order.size + 1)
  }
  return order
}

function contents(md: string) {
  return [...md.matchAll(/^(##|###) (.+)$/gm)].map((m) => ({ depth: m[1].length, text: m[2], id: headingId(m[2]) }))
}

// A figure's entrance (research-page.css keys it on data-reveal) plays once, when
// the reader first scrolls to it. Only a figure still below the fold is armed, so
// without JS, under reduced motion, or after a reload that lands mid-page, the
// figure is simply in its final state and never flashes empty.
function Figure({ labelledBy, children }: { labelledBy?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < innerHeight) return
    el.dataset.reveal = 'wait'
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.dataset.reveal = 'go'
        obs.disconnect()
      },
      // Waits until the figure's top is a quarter of the way up the screen.
      { rootMargin: '0px 0px -25% 0px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return (
    <figure ref={ref} className="eg-fig" aria-labelledby={labelledBy}>
      {children}
    </figure>
  )
}

function components(figNums: Map<string, number>, figures: Record<string, ReactNode>): Components {
  return {
    // A figure cannot sit inside the <p> react-markdown wraps a lone image in.
    p({ children, node, ...props }) {
      const kids = node?.children.filter((c) => c.type !== 'text' || c.value.trim() !== '')
      if (kids?.length === 1 && kids[0].type === 'element' && kids[0].tagName === 'img') return <>{children}</>
      return <p {...props}>{children}</p>
    },
    h2: ({ children }) => <h2 id={headingId(String(children))}>{children}</h2>,
    h3: ({ children }) => <h3 id={headingId(String(children))}>{children}</h3>,
    img({ src, alt, title }) {
      const key = typeof src === 'string' ? src : ''
      const drawn = figures[key]
      const titleId = `fig-${key}`
      return (
        <Figure labelledBy={drawn ? titleId : undefined}>
          {drawn ? (
            <>
              <div className="eg-fig-title" id={titleId}>
                Figure {figNums.get(key)}: {alt}
              </div>
              {drawn}
            </>
          ) : (
            <img src={key} alt={alt ?? ''} loading="lazy" />
          )}
          {title && <figcaption>{title}</figcaption>}
        </Figure>
      )
    },
    a({ href, children }) {
      // [](#fig-key) in the markdown becomes "Figure N", numbered like the figure itself, so the
      // prose can point at a figure without hardcoding a number that moves when figures are added.
      const figKey = href?.startsWith('#fig-') ? href.slice(5) : undefined
      if (figKey && figNums.has(figKey)) return <a href={href}>Figure {figNums.get(figKey)}</a>
      if (!href || !/^https?:\/\//.test(href)) return <a href={href && withSlash(href)}>{children}</a>
      return (
        <a href={href} target="_blank" rel="noreferrer noopener">
          {children}
        </a>
      )
    },
  }
}

function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const seen = new Map<string, boolean>()
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting || e.boundingClientRect.top < 0)
        setActive(ids.filter((id) => seen.get(id)).at(-1) ?? null)
      },
      { rootMargin: '0px 0px -70% 0px' },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    }
    return () => obs.disconnect()
  }, [ids.join('|')])
  return active
}

function CitationBlock({ bibtex, line }: { bibtex: string; line: ReactNode }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const report = (next: 'copied' | 'failed') => {
    setStatus(next)
    setTimeout(() => setStatus('idle'), next === 'copied' ? 1500 : 3000)
  }
  return (
    <>
      <p>{line}</p>
      <div className="eg-bib">
        <div className="eg-bib-bar">
          <span>BibTeX</span>
          <button
            type="button"
            aria-live="polite"
            onClick={() =>
              navigator.clipboard.writeText(bibtex).then(
                () => report('copied'),
                () => report('failed'),
              )
            }
          >
            {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed, select the text' : 'Copy'}
          </button>
        </div>
        <pre>{bibtex}</pre>
      </div>
    </>
  )
}

export type ResearchPageProps = {
  slug: string
  title: string
  date: string
  description: string
  markdown: string
  url: string
  tldr?: ReactNode[]
  figures?: Record<string, ReactNode>
  acknowledgements?: ReactNode
  author?: string
  /** BibTeX key; defaults to author, year and the slug's letters. */
  citeKey?: string
}

/**
 * Engram-style research post: a 620px column, numbered interactive figures, a
 * BibTeX block at the end. The contents rail appears only when the markdown has
 * headings, so a post written as continuous prose gets none.
 */
export function ResearchPage({ slug, title, date, description, markdown, url, tldr, figures = {}, acknowledgements, author = 'Aliasgar Khimani', citeKey }: ResearchPageProps) {
  const toc = contents(markdown)
  const active = useActiveHeading(toc.map((h) => h.id))
  // Built once per post: new component functions on each render would remount the figures and reset their state whenever the active heading changes.
  const mdComponents = useMemo(() => components(figureNumbers(markdown, figures), figures), [markdown, figures])
  const year = date.slice(0, 4)
  const bibtex = `@misc{${citeKey ?? `khimani${year}${slug.replace(/[^a-z]/g, '').slice(0, 12)}`},
  author = {${author}},
  title = {${title}},
  year = {${year}},
  howpublished = {khimani.dev},
  url = {${url}}
}`

  useEffect(() => {
    if (!document.getElementById('eg-fonts')) {
      const link = document.createElement('link')
      link.id = 'eg-fonts'
      link.rel = 'stylesheet'
      link.href = FONTS
      document.head.appendChild(link)
    }
    document.documentElement.classList.add('research-sheet')
    return () => document.documentElement.classList.remove('research-sheet')
  }, [])

  return (
    <article className="eg">
      <header className="eg-hero">
        <time dateTime={date}>{new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>
        <h1>{title}</h1>
        <p className="eg-sub">{description}</p>
        <p className="eg-byline">
          <span>Written by</span>
          {author}
        </p>
      </header>

      <div className="eg-layout">
        {toc.length > 0 && (
          <nav className="eg-toc" aria-label="Contents">
            <div className="eg-toc-label">Contents</div>
            <ol>
              {toc.map((h) => (
                <li key={h.id} className={h.depth === 3 ? 'eg-toc-sub' : undefined} data-active={active === h.id || undefined}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="eg-body">
          {tldr && (
            <aside className="eg-tldr">
              <strong>TLDR:</strong>
              <ul>
                {tldr.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </aside>
          )}

          <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
            {markdown}
          </ReactMarkdown>

          <footer className="eg-end">
            {acknowledgements && (
              <>
                <h2>Acknowledgements</h2>
                {acknowledgements}
              </>
            )}
            <h2 id="citation">Citation</h2>
            <CitationBlock
              bibtex={bibtex}
              line={
                <>
                  {author}. “<a href={url}>{title}</a>.” {year}.
                </>
              }
            />
          </footer>
        </div>
      </div>
    </article>
  )
}
