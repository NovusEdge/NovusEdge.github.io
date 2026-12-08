import { describe, expect, it } from 'vitest'
import { buildTowers, layoutTowers } from './graph-v2-layout'

const towers = buildTowers((key) => key)
const overlaps = (a: { x: number; y: number; w: number; h: number }, b: typeof a) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('layoutTowers', () => {
  // the narrowest window that still gets stacks, a small laptop, the review size, and two big screens
  it.each([
    [1200, 640],
    [1280, 800],
    [1680, 1109],
    [1920, 1080],
    [2560, 1440],
  ])('places every slab once, apart and on stage at %ix%i', (width, height) => {
    const layout = layoutTowers(towers, width, height)
    const ids = layout.placed.map((p) => p.slab.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBe(towers.reduce((n, t) => n + t.slabs.length, 0))

    for (const [i, a] of layout.placed.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(layout.left)
      expect(a.x + a.w).toBeLessThanOrEqual(layout.right)
      expect(a.y + a.h).toBeLessThanOrEqual(layout.ground)
      expect(a.y).toBeGreaterThanOrEqual(100)
      // 12px text needs a 19px slab and about 110px of width beside its icon
      expect(a.h).toBeGreaterThanOrEqual(19)
      expect(a.w).toBeGreaterThanOrEqual(108)
      for (const b of layout.placed.slice(i + 1)) expect(overlaps(a, b), `${a.slab.id} over ${b.slab.id}`).toBe(false)
    }
    expect(layout.chips.width).toBeGreaterThanOrEqual(280)
  })
})
