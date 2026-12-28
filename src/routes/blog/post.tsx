import { use, useRef } from 'react'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BackToBlog } from '../../components/back-to-blog'
import { NotifyInFlow } from '../../components/notify-ask'
import { TLink } from '../../components/page-transition'
import { useGSAP } from '@gsap/react'
import { Meta } from '../../lib/meta'
import { getPost, posts } from '../../lib/posts'
import { previousPost } from '../../lib/blog-list'
import blogListings from '../../i18n/blog-listings.json'
import { useLocalePath } from '../../i18n/use-locale-path'
import { getPostThumbnail } from '../../lib/thumbnails'
import { prefersReducedMotion } from '../../lib/motion'
import { revealPostContent } from '../../lib/reveals'
import { Markdown } from '../../components/markdown'
import { Rule } from '../../components/motifs'
import { PostSignoff } from '../../components/post-signoff'
import { ListenBar } from '../../components/listen-bar'
import { usePublishReactionsSlug } from '../../lib/reactions-slot'
import { SideFlourish } from '../../components/side-flourish'
import { TableOfContents } from '../../components/table-of-contents'
import { BlogDecorations } from '../../components/blog-decorations'
import { BlogInterstitials } from '../../components/blog-interstitial'
import NotFound from '../not-found'
import { PostHero } from './post-hero'
import { PlanAPage } from './plan-a-page'
import { GridPage } from './grid-page'
import { PaperPage } from './paper-page'
import { CHAT_POWER_FIGURES } from '../../components/chat-power-calc'
import { ChatPowerDots, ChatPowerRail } from '../../components/chat-power-rail'
import { PortalPage } from './portal-page'
import { OpenJevPage } from './openjev-page'
import { POSTLUMINAL_SLUG, PostluminalPage } from './postluminal-page'
import { MeaningPage } from './meaning-page'
import { HelloWorldPage } from './hello-world-page'
import { TextTonePage } from './text-tone-page'
import { MillenniumPage } from './millennium-page'
import { SpatialPage } from './spatial-page'
import { VibePage } from './vibe-page'
import { ContinuityPage } from './continuity-page'
import { isMeaningSlug } from '../../lib/meaning-data'
import { OPENJEV_SLUG } from '../../lib/openjev-data'
import { useLocale } from '../../i18n/context'

// ponytail: per-post decorations, add more as needed
const POST_DECORATIONS: Record<string, { id: string; src: string; side: 'left' | 'right'; triggerId: string; size?: string; offset?: Record<string, string> }[]> = {
  'chat-control-eu': [
    { id: 'camera', src: '/assets/blog/camera.webp', side: 'right', triggerId: 'its-not-just-your-dms', size: '140px', offset: { top: '35%', right: '3rem' } },
    { id: 'mind', src: '/assets/blog/mind-control.jpeg', side: 'left', triggerId: 'what-you-think', size: '160px', offset: { top: '40%', left: '2rem' } },
  ],
}

// ponytail: per-post interstitials (mid-page banners)
const POST_INTERSTITIALS: Record<string, { id: string; src: string; triggerId: string; exitTriggerId?: string }[]> = {
  'chat-control-eu': [
    { id: 'watched', src: '/assets/blog/chat-control-banner.jpeg', triggerId: 'willingly', exitTriggerId: 'convenience-always-wins' },
  ],
}

// ponytail: posts that disable the japanese side flourish
const HIDE_SIDE_FLOURISH = ['chat-control-eu', 'epistemic-collapse']

// locked picks: hero = Dither (1), content scroll = focus (2), sign-off = Terminal (0)
const DEFAULT_HERO = 1
const CONTENT = 'focus' as const
const SIGNOFF = 0

// ponytail: per-post hero variants (0=Cinematic, 1=Dither, 2=Framed, 3=Duotone, 4=CRT)
const POST_HERO: Record<string, number> = {
  'epistemic-collapse': 4,
  'shader-journeys-part-1': 0,
  'building-vs-creating': 6, // raw - natural aspect, no effects
  'your-agents-are-lazy': 4, // grain, so the thumbnail video plays; the dither shader only takes a still
}

export default function BlogPost() {
  return (
    <>
      <PostBody />
      <PostReactions />
      <PostNarration />
    </>
  )
}

// Sits outside PostBody so every bespoke page gets the bar too. getPost caches the
// promise per slug and locale, so this reads the same request PostBody does.
function PostNarration() {
  const { slug } = useParams()
  const locale = useLocale()
  const post = slug ? use(getPost(slug, locale.code)) : undefined
  // Narrations are English only; a missing translation falls back to English content.
  if (!post?.audio || post.contentLocale !== 'en') return null
  return <ListenBar key={post.slug} src={post.audio} title={post.title} />
}

function PostReactions() {
  const { slug } = useParams()
  const locale = useLocale()
  const post = slug ? use(getPost(slug, locale.code)) : undefined
  usePublishReactionsSlug(post && !post.draft ? post.slug : null)
  return null
}

function PostBody() {
  const { slug } = useParams()
  const proseRef = useRef<HTMLDivElement>(null)
  const locale = useLocale()
  const postPromise = slug ? getPost(slug, locale.code) : undefined
  const post = postPromise ? use(postPromise) : undefined

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      revealPostContent(proseRef.current, CONTENT)
    },
    { scope: proseRef, dependencies: [post?.slug] },
  )

  if (!post) return <NotFound />

  const image = getPostThumbnail(post.slug)

  // Plan A is typeset as the report it argues with, so it replaces the whole
  // page rather than styling the prose inside the shared shell.
  if (post.slug === 'plan-a-ai') return <PlanAPage post={post} image={image} />

  // The OpenJev release sits on Plan A's paper with a leaderboard that gets
  // revised as the post corrects its own first number.
  if (post.slug === OPENJEV_SLUG) return <OpenJevPage post={post} image={image} />

  // The Postluminal post shares the black spec-sheet look of its project page.
  if (post.slug === POSTLUMINAL_SLUG) return <PostluminalPage post={post} image={image} />

  // The Finland piece is about infrastructure nobody looks at, so it gets the
  // functionalist treatment rather than the shared prose shell.
  if (post.slug === 'googles-13-billion-in-finland') return <GridPage post={post} image={image} />

  // The chatbot-power estimate sits on Plan A's paper, with a calculator for readers who dispute its inputs.
  if (post.slug === '140-mw-of-chat') return <PaperPage post={post} image={image} figures={CHAT_POWER_FIGURES} head={<ChatPowerDots />} rail={<ChatPowerRail />} />

  // The trends piece argues nobody is in a state to read the signal, so it is
  // served as an onboarding portal that tracks whether you got to the end.
  if (post.slug === 'what-did-we-all-miss') return <PortalPage post={post} image={image} />

  // The meaning series is a sketchbook still being drawn, with a set piece of
  // two voices arguing around a head full of scribbles.
  if (isMeaningSlug(post.slug)) return <MeaningPage post={post} image={image} />

  // The first post is a greeting sent out with no idea who reads it, so it goes out
  // the way Voyager's did: etched on a gold record and launched into the dark.
  if (post.slug === 'hello-world') return <HelloWorldPage post={post} image={image} />

  // Typing keeps the words and drops the stress, so this page lets you hear the seven readings
  // before folding them into the one line a text box would send.
  if (post.slug === 'text-is-not-tone') return <TextTonePage post={post} image={image} />

  // The run of AI math results is drawn as a strange attractor that gains a trajectory per result.
  if (post.slug === 'two-millennium-problems-in-one-day') return <MillenniumPage post={post} image={image} />

  // The spatial post is long enough to need chapters: one opens at a time under an
  // animated hero, and its figures autoplay from src/components/spatial.
  if (post.slug === 'spatial-comprehension-in-llms') return <SpatialPage post={post} image={image} />

  // Written as a research note, so it takes the paper template with looping figures.
  if (post.slug === 'on-vibe-researching') return <VibePage post={post} image={image} />

  // An essay with no hero image: a text header with one word of the title in gold, and
  // looping figures in the prose.
  if (post.slug === 'true-intelligence-needs-continuity') return <ContinuityPage post={post} image={image} />

  return (
    <>
      <Meta title={post.title} description={post.description || post.title} image={image} />

      <PostHero variant={POST_HERO[post.slug] ?? DEFAULT_HERO} post={post} image={image} lang={post.contentLocale} />

      {!HIDE_SIDE_FLOURISH.includes(slug || '') && <SideFlourish variant={2} heroGate />}

      {post.toc && <TableOfContents content={post.content} lang={post.contentLocale} />}

      {slug && POST_DECORATIONS[slug] && <BlogDecorations decorations={POST_DECORATIONS[slug]} />}
      {slug && POST_INTERSTITIALS[slug] && <BlogInterstitials interstitials={POST_INTERSTITIALS[slug]} />}

      <article className="mx-auto max-w-4xl px-6 pb-24 pt-12 max-md:pt-2 dark:max-md:pt-0">
        <div className="mb-10 max-md:hidden">
          <BackToBlog />
        </div>

        <Rule className="mb-12 max-md:hidden" />

        <div
          ref={proseRef}
          lang={post.contentLocale}
          className="prose prose-neutral prose-blog max-w-none leading-relaxed text-charcoal/80 dark:prose-invert dark:text-bone/85 prose-headings:mt-12 prose-headings:mb-6 prose-headings:font-display prose-p:my-6 prose-h2:text-4xl prose-h3:text-2xl"
        >
          <Markdown>{post.content}</Markdown>
        </div>

        <ReadNext slug={post.slug} />
        <NotifyInFlow />

        <PostSignoff variant={SIGNOFF} />
      </article>
    </>
  )
}

// Phones only. The oldest post has no older one, so it links to the list of posts.
function ReadNext({ slug }: { slug: string }) {
  const { t } = useTranslation()
  const lp = useLocalePath()
  const locale = useLocale()
  const next = previousPost(posts, slug)
  if (!next) {
    return (
      <div className="mt-12 md:hidden">
        <BackToBlog />
      </div>
    )
  }
  const listing = (blogListings as Record<string, Record<string, { title: string }>>)[locale.code]
  return (
    <TLink data-next-post to={lp(`/blog/${next.slug}`)} className="group mt-12 block md:hidden">
      <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-charcoal/60 dark:text-bone/60">{t('blog.readNext')}</span>
      <span className="mt-2 block font-display text-xl font-bold leading-snug text-charcoal transition-colors duration-200 group-hover:text-paper-deep dark:text-bone dark:group-hover:text-paper">
        {listing?.[next.slug]?.title ?? next.title}
      </span>
    </TLink>
  )
}
