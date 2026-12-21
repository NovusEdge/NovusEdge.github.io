import { Meta } from '../../lib/meta'
import { Rule, MonoTag, JPLabel } from '../../components/motifs'

// English only on purpose, like outreach.tsx: a legal notice should not go through machine translation.
// Keep the storage list in step with src/: grep for localStorage when a feature adds a key.
const UPDATED = '21 December 2026'
const EMAIL = 'aliasgar@khimani.dev'

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

export default function Privacy() {
  return (
    <>
      <Meta
        title="Privacy notice"
        description="What khimani.dev stores on your device, what its reactions service keeps, which other services your browser contacts, and your rights."
      />
      <article className="mx-auto max-w-4xl px-6 pb-24 pt-36">
        <MonoTag>Privacy · updated {UPDATED}</MonoTag>
        <div className="relative mt-3 w-fit">
          <div className="absolute -left-10 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 lg:flex">
            <JPLabel>個人情報</JPLabel>
            <span aria-hidden className="h-4 w-px bg-gold/50" />
          </div>
          <h1 className="font-display text-4xl font-black text-charcoal md:text-5xl dark:text-bone">Privacy notice</h1>
        </div>
        <Rule className="mt-8" />

        <div className="prose prose-neutral prose-blog mt-10 max-w-none leading-relaxed text-charcoal/80 dark:prose-invert dark:text-bone/85 prose-headings:mb-4 prose-headings:mt-10 prose-headings:font-display prose-h2:text-2xl">
          <p>
            This page covers what happens to your data when you read khimani.dev. There are no accounts and no cookies,
            and nothing here is sold or used for advertising. If I emailed you about your organisation's website, the{' '}
            <a href="/privacy/outreach/">outreach privacy notice</a> covers that instead.
          </p>

          <h2>Who I am</h2>
          <p>
            Aliasgar Khimani, a software developer based in Finland. I run this site and I am the data controller for
            it. You can reach me at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>

          <h2>What stays on your device</h2>
          <p>
            The site keeps a few settings in your browser's local storage, so they survive a reload, and a small
            background script if you turn on post notifications. None of it leaves your device, except the reactions ID
            and the push address, both described below.
          </p>
          <ul>
            <li>Your light or dark theme.</li>
            <li>Your accessibility settings, such as text size and reduced motion.</li>
            <li>Whether the pixel friends and the winter snow are on.</li>
            <li>A random reactions ID, and which reactions you gave on each post.</li>
            <li>
              If you turn on post notifications, a small background script (a service worker) and your language
              setting, so a notification opens the post in your language. Your browser also holds the push address
              its push service issued, and a small timestamp of when it last confirmed that address to the server.
            </li>
            <li>
              On the <a href="/blog/spatial-comprehension-in-llms/">spatial comprehension post</a>, your usual scrolling and
              pointer pace, which the page's demo uses to notice when you seem stuck. It is worked out in your browser and
              never sent anywhere.
            </li>
          </ul>
          <p>
            Clearing this site's data in your browser removes all of it, except the push address stored on the server.
            That stays there until you turn notifications off from the bell in the corner menu, or until the push service
            reports it gone.
          </p>

          <h2>Reactions</h2>
          <p>
            When you react to a post, your browser sends the post, the emoji and your random reactions ID to a small
            service I run on Cloudflare at api.khimani.dev. It keeps those three things and the time, so that each
            reader counts once per emoji. Removing your reaction deletes that record. The ID is not linked to your name,
            your email or anything else about you.
          </p>
          <p>
            To limit spam, each reaction also counts against a daily limit per internet connection. For that the service
            keeps a scrambled form of your IP address: a one-way hash, mixed with a random value that changes every day,
            so it cannot be turned back into the address or matched across days. These rows are deleted after a day, and
            they can stay in the database's backups for up to a week. Reading the counts sends no ID and stores nothing.
          </p>
          <p>
            The legal basis is legitimate interests (Article 6(1)(f) of the GDPR): counting reactions honestly and
            keeping the counter usable.
          </p>
          <p>
            Links made with the share button carry three tags (utm_source, utm_medium and utm_campaign) that name the
            page and whether the link was shared or copied. They say nothing about who shared it. Cabin counts visits
            that arrive through such a link.
          </p>

          <h2>Post notifications</h2>
          <p>
            If you turn on notifications for new posts, your browser asks its push service (Google for Chrome, Mozilla for
            Firefox, Apple for Safari, Microsoft for Edge) for a push address, and sends that address to the small service I run
            at api.khimani.dev, the same one that handles reactions. It keeps the address and when it was added. The address identifies that browser's subscription and nothing else about
            you. Your browser also stores a small background script and your language setting, so a notification opens the
            post in your language.
          </p>
          <p>
            When a new post goes up, a job sends an empty message to every stored address through those push services, and
            your browser fetches the post's title to show it. Turning notifications off from the bell in the corner menu
            deletes your address. An address the push service reports as gone is deleted the next time a post is sent.
            Saving an address counts against the same daily per-connection limit as reactions, kept as a scrambled hash for
            a day. The legal basis is your consent (GDPR Art. 6(1)(a)), which you withdraw by turning notifications off.
          </p>

          <h2>Other services your browser contacts</h2>
          <p>
            Loading a page makes your browser ask these services for files. Each of them receives your IP address and
            browser details as part of that request, under its own privacy policy.
          </p>
          <ul>
            <li>
              GitHub Pages, which serves the site (
              <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" {...external}>
                GitHub's privacy statement
              </a>
              ).
            </li>
            <li>
              Cabin, for visitor counts. It sets no cookies and does not store IP addresses (
              <a href="https://withcabin.com/privacy" {...external}>
                Cabin's privacy policy
              </a>
              ).
            </li>
            <li>
              Google Fonts and Fontshare, for the typefaces (
              <a href="https://policies.google.com/privacy" {...external}>
                Google's privacy policy
              </a>
              ,{' '}
              <a href="https://www.fontshare.com/terms" {...external}>
                Fontshare's terms
              </a>
              ).
            </li>
            <li>
              YouTube, only on posts with an embedded video, through its privacy-enhanced mode (youtube-nocookie.com).
            </li>
            <li>
              Cloudflare, which runs the reactions service described above. Its Web Analytics also counts page views
              and measures how fast pages load, without cookies and without storing your IP address.
            </li>
            <li>
              Only if you turn on post notifications: your browser's push service (Google, Mozilla, Apple or Microsoft),
              which issues the push address and delivers the notifications under its own privacy policy.
            </li>
          </ul>
          <p>
            Some of these companies are based in the United States. Their transfers rely on the EU-US Data Privacy
            Framework or the European Commission's standard contractual clauses.
          </p>

          <h2>Your rights</h2>
          <p>
            You can ask me for a copy of what I hold, ask me to correct or delete it, or object to my using it. For
            reactions, send me the reactions ID from your browser's local storage (the <code>reactions:reader</code> entry)
            and I will delete everything stored under it. I answer within one month. If you are unhappy with how I handle
            your data, you can complain to the{' '}
            <a href="https://tietosuoja.fi/en/home" {...external}>
              Data Protection Ombudsman of Finland
            </a>
            .
          </p>

          <h2>Credits</h2>
          <p>
            The reaction emoji are{' '}
            <a href="https://googlefonts.github.io/noto-emoji-animation/" {...external}>
              Noto Animated Emoji
            </a>{' '}
            by Google, used under{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/legalcode" {...external}>
              CC BY 4.0
            </a>
            . The still images are resized frames of the originals.
          </p>
        </div>
      </article>
    </>
  )
}
