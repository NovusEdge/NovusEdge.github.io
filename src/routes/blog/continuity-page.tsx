import { useTranslation } from 'react-i18next'
import { Meta } from '../../lib/meta'
import type { Post } from '../../lib/posts'
import { Markdown } from '../../components/markdown'
import { PostSignoff } from '../../components/post-signoff'
import { HeroTitle } from './post-hero'

const PROSE =
  'prose prose-neutral prose-blog max-w-none leading-relaxed text-charcoal/80 dark:prose-invert dark:text-bone/85 prose-headings:mt-16 prose-headings:mb-6 prose-headings:font-display prose-p:my-6 prose-h2:text-4xl'

export function ContinuityPage({ post, image }: { post: Post; image?: string | null }) {
  const { i18n } = useTranslation()
  const date = new Date(post.date).toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

  return (
    <article className="mx-auto max-w-3xl px-6 pb-24 pt-32" lang={post.contentLocale}>
      <Meta title={post.title} description={post.description || post.title} image={image} />
      <header className="mb-14">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/60 dark:text-bone/60">
          <time dateTime={post.date}>{date}</time>
        </p>
        <h1 className="mt-4 font-display text-4xl font-black leading-[1.05] text-charcoal dark:text-bone md:text-6xl">
          <HeroTitle post={post} />
        </h1>
        <p className="mt-6 font-prose text-xl leading-relaxed text-charcoal/70 dark:text-bone/70">{post.description}</p>
      </header>

      <div className={PROSE}>
        <Markdown>{post.content}</Markdown>
      </div>

      <PostSignoff variant={0} />
    </article>
  )
}
