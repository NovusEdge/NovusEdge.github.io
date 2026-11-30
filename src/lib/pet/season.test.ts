import { describe, expect, it } from 'vitest'
import { isSnowSeason, isWinter, stoatCoat } from './season'

describe('season', () => {
  it('counts November through March as winter', () => {
    expect(isWinter(new Date(2026, 10, 1))).toBe(true)
    expect(isWinter(new Date(2027, 2, 31))).toBe(true)
    expect(isWinter(new Date(2026, 3, 1))).toBe(false)
    expect(isWinter(new Date(2026, 9, 31))).toBe(false)
  })

  it('puts the stoat in white for winter', () => {
    expect(stoatCoat(new Date(2026, 11, 1))).toBe('winter')
    expect(stoatCoat(new Date(2026, 6, 1))).toBe('summer')
  })

  it('snows from 1 December to 6 January', () => {
    expect(isSnowSeason(new Date(2026, 10, 30, 23, 59))).toBe(false)
    expect(isSnowSeason(new Date(2026, 11, 1))).toBe(true)
    expect(isSnowSeason(new Date(2026, 11, 31, 23, 59))).toBe(true)
    expect(isSnowSeason(new Date(2027, 0, 6, 23, 59))).toBe(true)
    expect(isSnowSeason(new Date(2027, 0, 7))).toBe(false)
    expect(isSnowSeason(new Date(2027, 1, 15))).toBe(false)
  })
})
