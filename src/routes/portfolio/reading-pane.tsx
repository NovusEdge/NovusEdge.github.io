import type { ComponentProps, CSSProperties } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from '../../components/icons'
import { SiIcon } from '../../components/project-header'
import type { Project, Tag } from '../../content/projects'
import { useLocale } from '../../i18n/context'
import { useLocalePath } from '../../i18n/use-locale-path'
import { techRef } from '../../lib/tech-icons'
import { hasPage } from './content'
import { PLATES } from './plates'
import { ShaderPlate } from './shader-plate'
import { ARROW, CoverCard, OutArrow, PHASE_LABEL } from './shelf'
import { COVERS } from './shelf-covers'

export const TAG_LABEL: Record<Tag, string> = {
  agents: 'portfolio.tag.agents',
  memory: 'portfolio.tag.memory',
  research: 'portfolio.tag.research',
  'claude code': 'portfolio.tag.claudeCode',
  systems: 'portfolio.tag.systems',
  security: 'portfolio.tag.security',
  graphics: 'portfolio.tag.graphics',
  models: 'portfolio.tag.models',
  library: 'portfolio.tag.library',
  toys: 'portfolio.tag.toys',
}

// Project descriptions are English in every locale, as the detail pages are.
export function useCopyLang() {
  return useLocale().default ? undefined : 'en'
}

// The project's page here, else its first external link. With neither it is a plain button: a row still has to take focus and a tap.
export function ProjectLink({ p, children, ...rest }: { p: Project } & Omit<ComponentProps<'a'>, 'href' | 'ref'>) {
  const lp = useLocalePath()
  if (hasPage(p.slug)) return <Link to={lp(`/portfolio/${p.slug}`)} {...rest}>{children}</Link>
  const href = p.links[0]?.href
  if (!href) return <button type="button" {...(rest as ComponentProps<'button'>)}>{children}</button>
  return <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
}

// Several brand marks are black or near-black (Rust, MCP, Expo) and vanish on charcoal, so those draw in bone.
function brandOnDark(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance < 0.18 ? 'var(--color-bone)' : `#${hex}`
}

function TechChips({ tech }: { tech: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tech.map((name) => {
        const icon = techRef(name).icon
        return (
          <li key={name} className="pf-tech" style={icon ? { ['--brand' as string]: brandOnDark(icon.hex) } : undefined}>
            {icon && <SiIcon path={icon.path} className="h-[18px] w-[18px] shrink-0" />}
            {name}
          </li>
        )
      })}
    </ul>
  )
}

function PlateSheet({ project: p, playing }: { project: Project; playing: boolean }) {
  const { t } = useTranslation()
  const copyLang = useCopyLang()
  const plate = PLATES[p.slug]

  return (
    <article className="pf-sheet" style={{ '--accent': plate.accent } as CSSProperties}>
      <div className="relative">
        <ShaderPlate plate={plate} playing={playing} className="pf-sheet-plate" />
        <div className="pf-sheet-head">
          <p>{t(PHASE_LABEL[p.phase])} · {p.year}{p.lang && ` · ${p.lang}`}</p>
          <h3>
            {p.title}
            {p.jp && <span lang="ja" aria-hidden="true">{p.jp}</span>}
          </h3>
        </div>
      </div>
      <div className="pf-sheet-text">
        <div lang={copyLang}>
          <p className="pf-sheet-lede">{p.description}</p>
          <p className="pf-sheet-body">{p.body}</p>
        </div>
        <div>
          <ul className="mb-5 flex flex-wrap gap-1.5">
            {p.tags.map((tag) => <li key={tag} className="pf-sheet-tag">{t(TAG_LABEL[tag])}</li>)}
          </ul>
          <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-bone/55">{t('portfolio.builtWith')}</p>
          <TechChips tech={p.tech} />
          {(hasPage(p.slug) || p.links[0]) && (
            <ProjectLink p={p} className="pf-sheet-open">
              {t('portfolio.index.open')} {hasPage(p.slug) ? <ArrowRight className={ARROW} /> : <OutArrow />}
            </ProjectLink>
          )}
        </div>
      </div>
    </article>
  )
}

export function PaneContent({ project, playing }: { project: Project; playing: boolean }) {
  // Keyed: a cover leaves inline styles behind (see CoverCard).
  if (project.slug in COVERS) return <CoverCard key={project.slug} p={project} playing={playing} />
  return <PlateSheet project={project} playing={playing} />
}
