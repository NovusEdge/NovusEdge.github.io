import { useTranslation } from 'react-i18next'
import { useLocalePath } from '../i18n/use-locale-path'
import { ArrowLeft } from './icons'
import { TLink } from './page-transition'
import { filledButton } from './surfaces'

export function BackToBlog() {
  const { t } = useTranslation()
  const lp = useLocalePath()
  // The locale strings carry "[ ... ]" brackets for the pages that still print them bare.
  const label = t('blog.backToBlog').replace(/^\[\s*|\s*\]$/g, '')
  return (
    <TLink
      to={lp('/blog')}
      className={`group inline-flex h-9 items-center gap-1.5 pl-2.5 pr-3.5 font-body text-sm font-medium ${filledButton}`}
    >
      <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
      {label}
    </TLink>
  )
}
