import type { ComponentType } from 'react'
import type { LayoutProps } from './layouts'
import Stoat from './detail-stoat'
import Ocloak from './detail-ocloak'
import Engrammic from './detail-engrammic'
import Palpatine from './detail-palpatine'
import Veil from './detail-veil'
import Docket from './detail-docket'
import Flocc from './detail-flocc'
import Folo from './detail-folo'
import Sundial from './detail-sundial'
import Postluminal from './detail-postluminal'

// Per-project fully-custom detail pages. A slug present here overrides the
// shared Dossier layout; absent slugs keep the dossier.
export const CUSTOM_PAGES: Record<string, ComponentType<LayoutProps>> = {
  docket: Docket,
  flocc: Flocc,
  folo: Folo,
  sundial: Sundial,
  postluminal: Postluminal,
  stoat: Stoat,
  ocloak: Ocloak,
  engrammic: Engrammic,
  palpatine: Palpatine,
  veil: Veil,
}
