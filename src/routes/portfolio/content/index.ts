import type { ProjectContent } from './types'
import { stoat } from './stoat'
import { engrammic } from './engrammic'
import { veil } from './veil'
import { ocloak } from './ocloak'
import { palpatine } from './palpatine'
import { docket } from './docket'
import { flocc } from './flocc'
import { folo } from './folo'
import { sundial } from './sundial'
import { postluminal } from './postluminal'

// A project appears here once it has a written page. The portfolio index reads
// the same map to decide which cards link out instead of flipping.
export const PROJECT_PAGES: Record<string, ProjectContent> = {
  docket,
  flocc,
  folo,
  sundial,
  postluminal,
  stoat,
  engrammic,
  veil,
  ocloak,
  palpatine,
}

export const hasPage = (slug: string) => slug in PROJECT_PAGES
