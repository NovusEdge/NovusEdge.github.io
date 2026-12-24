import { useTranslation } from 'react-i18next'
import { Markdown } from '../../components/markdown'
import { TLink } from '../../components/page-transition'
import { getProject } from '../../content/projects'
import { useLocalePath } from '../../i18n/use-locale-path'
import { Meta } from '../../lib/meta'
import type { Post } from '../../lib/posts'
import { Arrow, usePostluminalSheet } from '../portfolio/detail-postluminal'
import '../portfolio/postluminal.css'

export const POSTLUMINAL_SLUG = 'porting-shadertoy-to-godot-with-an-8b-model'

const STATS = [
  ['9.5% → 81.0%', 'real shaders ported on the first try'],
  ['5,610', 'training rows, all rendered and checked'],
  ['1 × H100', 'LoRA SFT with Halo'],
  ['3', 'Halo Competition placements'],
]

export function PostluminalPage({ post, image }: { post: Post; image?: string | null }) {
  const { i18n } = useTranslation()
  const lp = useLocalePath()
  usePostluminalSheet()
  const project = getProject('postluminal')
  const link = (label: string) => project?.links.find((l) => l.label === label)?.href
  const date = new Date(post.date).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

  return (
    <div className="pl dark" lang={post.contentLocale}>
      <Meta title={post.title} description={post.description || post.title} image={image} />
      <div className="pl-shell">
        <header className="pl-hero">
          <div className="pl-dots" aria-hidden="true" />
          <p className="pl-status">
            <i aria-hidden="true" />
            <time dateTime={post.date}>{date}</time> · NovusEdge
          </p>
          <h1>{post.title}</h1>
          <p className="pl-standfirst">{post.description}</p>
          <div className="pl-actions">
            <a className="pl-pill" href={link('writeup')} target="_blank" rel="noreferrer">
              See the gallery <Arrow out />
            </a>
            <a className="pl-ghost" href={link('model')} target="_blank" rel="noreferrer">
              Get the model <Arrow out />
            </a>
            <TLink className="pl-ghost" to={lp('/portfolio/postluminal')}>
              Project page <Arrow />
            </TLink>
          </div>
        </header>

        <div className="pl-stats">
          {STATS.map(([figure, caption]) => (
            <div key={caption}>
              <b>{figure}</b>
              <span>{caption}</span>
            </div>
          ))}
        </div>

        <article className="pl-article pl-body">
          <Markdown>{post.content}</Markdown>
        </article>

      </div>
    </div>
  )
}
