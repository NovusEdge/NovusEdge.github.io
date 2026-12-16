import { describe, expect, it } from 'vitest'
import { arcPositions, shareUrl } from './corner-menu'

describe('shareUrl', () => {
  it('tags a post link with the slug and drops earlier tags and the hash', () => {
    expect(shareUrl('https://khimani.dev/blog/one-in-fifty/?utm_source=x#ch2', 'copy', 'one-in-fifty')).toBe(
      'https://khimani.dev/blog/one-in-fifty/?utm_source=site_share&utm_medium=copy&utm_campaign=one-in-fifty',
    )
  })
  it('falls back to the path, and to home on the root', () => {
    expect(shareUrl('https://khimani.dev/fi/portfolio/', 'native', null)).toContain('utm_campaign=fi%2Fportfolio')
    expect(shareUrl('https://khimani.dev/', 'native', null)).toContain('utm_medium=native&utm_campaign=home')
  })
})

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
