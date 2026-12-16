import type { Side } from './pet/corners'

// Offsets from the trigger's centre, in CSS translate terms (negative y is up). Items sweep from
// straight up to level with the trigger, towards the screen centre.
export function arcPositions(count: number, radius: number, side: Side): { x: number; y: number }[] {
  const inward = side === 'right' ? -1 : 1
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI / 2) * (1 + (count > 1 ? i / (count - 1) : 0))
    return { x: inward * -Math.cos(angle) * radius, y: -Math.sin(angle) * radius }
  })
}
