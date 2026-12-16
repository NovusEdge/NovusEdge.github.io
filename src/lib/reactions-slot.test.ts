import { afterEach, describe, expect, it } from 'vitest'
import { getReactionsSlug, setReactionsSlug } from './reactions-slot'

describe('reactions slot', () => {
  afterEach(() => setReactionsSlug(null))

  it('starts empty and holds the slug it is given', () => {
    expect(getReactionsSlug()).toBeNull()
    setReactionsSlug('a-post')
    expect(getReactionsSlug()).toBe('a-post')
  })
})
