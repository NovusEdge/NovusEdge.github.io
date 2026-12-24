import { describe, expect, it } from 'vitest'
import { publishedPostPath, winToastDue } from './wins'

const due = { today: '2027-01-10', toastUntil: '2027-01-31', onPostPage: false, seen: false }

describe('winToastDue', () => {
  it('shows to a visitor who has not seen it, before the last day', () => {
    expect(winToastDue(due)).toBe(true)
  })

  it('still shows on the last day', () => {
    expect(winToastDue({ ...due, today: '2027-01-31' })).toBe(true)
  })

  it('stops the day after the last day', () => {
    expect(winToastDue({ ...due, today: '2027-02-01' })).toBe(false)
  })

  it('does not show again once dismissed', () => {
    expect(winToastDue({ ...due, seen: true })).toBe(false)
  })

  it('stays off post pages, where the notify prompt uses the same corner', () => {
    expect(winToastDue({ ...due, onPostPage: true })).toBe(false)
  })
})

describe('publishedPostPath', () => {
  it('returns the post path when the post is published', () => {
    expect(publishedPostPath('/blog/a-post', ['other', 'a-post'])).toBe('/blog/a-post')
  })

  it('returns nothing for a draft, so no link points at a 404', () => {
    expect(publishedPostPath('/blog/a-post', ['other'])).toBeUndefined()
  })

  it('ignores a trailing slash', () => {
    expect(publishedPostPath('/blog/a-post/', ['a-post'])).toBe('/blog/a-post/')
  })
})
