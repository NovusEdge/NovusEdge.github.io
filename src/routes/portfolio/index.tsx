import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { SplitText } from 'gsap/SplitText'
import { prefersReducedMotion } from '../../lib/motion'
import { Meta } from '../../lib/meta'
import { Shelf } from './shelf'
import { ProjectIndex } from './project-index'
import './shelf.css'

gsap.registerPlugin(SplitText)

export default function PortfolioIndex() {
  const { t } = useTranslation()
  const scope = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    // The title stands behind the shelf, so its letters come up from behind the shelf's top edge.
    const title = SplitText.create('.pf-title', { type: 'chars' })
    gsap.timeline()
      .from(title.chars, { yPercent: 75, duration: 1, ease: 'power4.out', stagger: 0.04 })
      .from('.pf-leaf', { yPercent: 10, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, clearProps: 'transform,opacity' }, 0.15)
  }, { scope })

  return (
    <main ref={scope} className="relative overflow-x-clip bg-charcoal text-bone">
      <Meta title={t('portfolio.title')} description="Projects by Aliasgar Khimani: docket and other agent infrastructure, Claude Code tools, research code, and earlier security work." />
      <div className="mx-auto max-w-[1288px] px-4 pb-40 pt-28 md:px-6">
        <header>
          <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60">
            <span className="pf-section-no">01 / {t('portfolio.sectionLabel')}</span>
            <span>作品 · sakuhin</span>
          </div>
          <h1 className="pf-title mt-5 font-display font-black">{t('portfolio.title')}</h1>
        </header>
        <Shelf />
        <ProjectIndex />
      </div>
    </main>
  )
}
