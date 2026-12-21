import { generateKeyPairSync, verify } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { chooseAnnouncement, guidFor, publicKeyFromJwk, vapidJwt } from './notify-lib.mjs'

const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
const jwk = privateKey.export({ format: 'jwk' })
const part = (s) => JSON.parse(Buffer.from(s, 'base64url').toString())

describe('vapidJwt', () => {
  it('signs ES256 claims as a raw 64-byte signature', () => {
    const [h, c, s] = vapidJwt(jwk, 'https://fcm.googleapis.com', 0).split('.')
    expect(part(h)).toEqual({ typ: 'JWT', alg: 'ES256' })
    expect(part(c)).toEqual({ aud: 'https://fcm.googleapis.com', exp: 12 * 3600, sub: 'https://khimani.dev' })
    const sig = Buffer.from(s, 'base64url')
    expect(sig).toHaveLength(64)
    expect(verify('sha256', Buffer.from(`${h}.${c}`), { key: publicKey, dsaEncoding: 'ieee-p1363' }, sig)).toBe(true)
  })
})

describe('publicKeyFromJwk', () => {
  it('is the 65-byte uncompressed point', () => {
    const raw = Buffer.from(publicKeyFromJwk(jwk), 'base64url')
    expect(raw).toHaveLength(65)
    expect(raw[0]).toBe(4)
    expect(raw.subarray(1, 33).toString('base64url')).toBe(jwk.x)
  })
})

const post = (slug, date) => ({ slug, date, title: slug.toUpperCase(), description: `About ${slug}` })

describe('chooseAnnouncement', () => {
  it('records everything and announces nothing on the first run', () => {
    expect(chooseAnnouncement([post('a', '2026-01-01')], null)).toEqual({ next: { announced: [guidFor('a')], current: null }, announce: null })
  })
  it("uses a post's notif line as the body when it has one", () => {
    const { announce } = chooseAnnouncement([{ ...post('a', '2026-01-01'), notif: 'Read this' }], { announced: [], current: null })
    expect(announce.description).toBe('Read this')
  })
  it('does nothing when no post is new', () => {
    expect(chooseAnnouncement([post('a', '2026-01-01')], { announced: [guidFor('a')], current: null })).toEqual({ next: null, announce: null })
  })
  it('announces a backdated new post', () => {
    const { next, announce } = chooseAnnouncement([post('new', '2025-01-01'), post('old', '2026-06-01')], { announced: [guidFor('old')], current: null })
    expect(announce).toEqual({ slug: 'new', title: 'NEW', description: 'About new' })
    expect(next).toEqual({ announced: [guidFor('old'), guidFor('new')], current: announce })
  })
  it('announces only the newest of several new posts and marks all of them', () => {
    const { next, announce } = chooseAnnouncement([post('b', '2026-02-01'), post('c', '2026-03-01')], { announced: [], current: null })
    expect(announce.slug).toBe('c')
    expect(next.announced).toEqual([guidFor('b'), guidFor('c')])
  })
  it('never re-announces a post that was unpublished and republished', () => {
    const state = { announced: [guidFor('a')], current: null }
    expect(chooseAnnouncement([], state)).toEqual({ next: null, announce: null })
    expect(chooseAnnouncement([post('a', '2026-01-01')], state)).toEqual({ next: null, announce: null })
  })
})
