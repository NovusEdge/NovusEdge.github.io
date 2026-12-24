// Families only the portfolio covers and detail pages and the Text != Tone post set. They used to
// ride in index.html's render-blocking request, which made every page, the home page included,
// wait on eleven families. text-tone/fonts.ts loads that post's extra weights on top of these.
export const PAGE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Serif:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&family=Funnel+Display:wght@300..800&family=Funnel+Sans:ital,wght@0,300..800;1,300..800&family=IM+Fell+English:ital@0;1&family=Spectral:ital,wght@0,400;0,600;1,400&family=Instrument+Serif:ital@1&family=Geist:wght@400;500&display=swap'

export const PAGE_FONTS_ID = 'page-fonts'

// bare: locale-stripped path without a trailing slash
export const needsPageFonts = (bare: string) => bare === '/portfolio' || bare.startsWith('/portfolio/') || bare === '/blog/text-is-not-tone' || bare === '/blog/porting-shadertoy-to-godot-with-an-8b-model'

// Prerendered pages carry the link in <head> (main.tsx); client navigation adds it here.
export function ensurePageFonts() {
  if (document.getElementById(PAGE_FONTS_ID)) return
  const link = document.createElement('link')
  link.id = PAGE_FONTS_ID
  link.rel = 'stylesheet'
  link.href = PAGE_FONTS_HREF
  document.head.appendChild(link)
}
