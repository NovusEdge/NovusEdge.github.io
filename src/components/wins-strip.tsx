import { useTranslation } from 'react-i18next'
import { wins } from '../content/wins'
import { posts } from '../lib/posts'
import { publishedPostPath } from '../lib/wins'
import { useLocalePath } from '../i18n/use-locale-path'
import { TLink } from './page-transition'

export function WinsStrip() {
  const lp = useLocalePath()
  const { t } = useTranslation()
  const published = posts.map((p) => p.slug)
  return (
    <div data-card className="mt-8 rounded border border-gold/40 bg-gold/[0.04] px-5 py-4">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-sm text-gold" aria-hidden>
          勝
        </span>
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t('wins.heading')}</span>
      </div>
      {wins.map((w) => (
        <div key={w.id} className="mt-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-lg font-black text-charcoal dark:text-bone">{w.event}</span>
            <span className="font-mono text-xs text-charcoal/50 dark:text-bone/50">{w.date}</span>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm text-charcoal/80 dark:text-bone/80">
            {w.placements.map((p) => (
              <li key={p.track}>
                <span className="text-gold">{p.place}</span> {p.track}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-charcoal/60 dark:text-bone/60">
            <span>{w.prize}</span>
            {publishedPostPath(w.post, published) && (
              <TLink to={lp(w.post)} className="underline decoration-gold/50 underline-offset-4 hover:text-gold">
                {t('wins.howBuilt')}
              </TLink>
            )}
            <TLink to={lp(w.project)} className="underline decoration-gold/50 underline-offset-4 hover:text-gold">
              {t('wins.project')}
            </TLink>
            <a href={w.proof.href} target="_blank" rel="noreferrer" className="underline decoration-gold/50 underline-offset-4 hover:text-gold">
              {w.proof.label}
            </a>
          </div>
        </div>
      ))}
    </div>
  )
}
