import { describe, expect, it } from 'vitest'
import { arcPositions } from './corner-menu'

describe('arcPositions', () => {
  it.each([3, 4])('sweeps %i items from straight up to level, inward', (count) => {
    const right = arcPositions(count, 92, 'right')
    expect(right).toHaveLength(count)
    expect(right[0].x).toBeCloseTo(0)
    expect(right[0].y).toBeCloseTo(-92)
    expect(right[count - 1].x).toBeCloseTo(-92)
    expect(right[count - 1].y).toBeCloseTo(0)
  })

  it('mirrors x for the left side', () => {
    const left = arcPositions(4, 92, 'left')
    const right = arcPositions(4, 92, 'right')
    left.forEach((p, i) => {
      expect(p.x).toBeCloseTo(-right[i].x)
      expect(p.y).toBeCloseTo(right[i].y)
    })
    expect(left[3].x).toBeCloseTo(92)
  })

  it('keeps every item on the radius', () => {
    for (const p of arcPositions(4, 92, 'left')) expect(Math.hypot(p.x, p.y)).toBeCloseTo(92)
  })

  it('puts a lone item straight up', () => {
    expect(arcPositions(1, 92, 'right')[0].y).toBeCloseTo(-92)
  })
})
