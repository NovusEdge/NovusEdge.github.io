import type { Side } from './pet/corners'

// Tagged so Cabin's Campaigns view counts visits from shared links. Query and hash are dropped so a
// link shared from a tagged visit does not carry the earlier tags along.
export function shareUrl(href: string, method: 'native' | 'copy', slug: string | null): string {
  const url = new URL(href)
  const campaign = slug ?? (url.pathname.replace(/^\/|\/$/g, '') || 'home')
  url.search = new URLSearchParams({ utm_source: 'site_share', utm_medium: method, utm_campaign: campaign }).toString()
  url.hash = ''
  return url.toString()
}

// Offsets from the trigger's centre, in CSS translate terms (negative y is up). Items sweep from
// straight up to level with the trigger, towards the screen centre.
export function arcPositions(count: number, radius: number, side: Side): { x: number; y: number }[] {
  const inward = side === 'right' ? -1 : 1
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI / 2) * (1 + (count > 1 ? i / (count - 1) : 0))
    return { x: inward * -Math.cos(angle) * radius, y: -Math.sin(angle) * radius }
  })
}
