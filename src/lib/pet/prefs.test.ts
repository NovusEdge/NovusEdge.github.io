import { describe, expect, it } from 'vitest'
import { loadPetPrefs, PREFS_KEY, savePetPrefs } from './prefs'

function memory(initial: Record<string, string> = {}): Storage {
  const m = new Map(Object.entries(initial))
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: () => null,
    get length() {
      return m.size
    },
  }
}

const throwing: Storage = {
  ...memory(),
  getItem: () => {
    throw new Error('blocked')
  },
  setItem: () => {
    throw new Error('blocked')
  },
}

describe('loadPetPrefs', () => {
  it('is on by default, snow included', () => {
    expect(loadPetPrefs(memory())).toEqual({ on: true, snow: true })
  })

  it('keeps a saved off', () => {
    expect(loadPetPrefs(memory({ [PREFS_KEY]: JSON.stringify({ on: false }) }))).toEqual({ on: false, snow: true })
  })

  it('keeps snow off apart from the friends', () => {
    expect(loadPetPrefs(memory({ [PREFS_KEY]: JSON.stringify({ on: true, snow: false }) }))).toEqual({ on: true, snow: false })
  })

  it('reads a cat-era off as off', () => {
    expect(loadPetPrefs(memory({ [PREFS_KEY]: JSON.stringify({ cat: false, coat: 'black', stoat: 'off' }) }))).toEqual({ on: false, snow: true })
  })

  it('survives garbage, non-object JSON, throwing storage and no storage', () => {
    const fresh = { on: true, snow: true }
    expect(loadPetPrefs(memory({ [PREFS_KEY]: '{nope' }))).toEqual(fresh)
    expect(loadPetPrefs(memory({ [PREFS_KEY]: '5' }))).toEqual(fresh)
    expect(loadPetPrefs(throwing)).toEqual(fresh)
    expect(loadPetPrefs(null)).toEqual(fresh)
    expect(() => savePetPrefs({ on: false, snow: true }, throwing)).not.toThrow()
  })
})
