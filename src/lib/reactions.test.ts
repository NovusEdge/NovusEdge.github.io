import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMOJI as WORKER_EMOJI } from '../../workers/reactions/src/index'
import {
  EMOJI,
  createWriteQueue,
  loadCounts,
  ownReactions,
  pillReactions,
  readerId,
  saveOwnReactions,
  topReactions,
  type Counts,
  type EmojiName,
} from './reactions'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('keeps the same 13 names, in the same order, as the Worker', () => {
  expect([...EMOJI]).toEqual(WORKER_EMOJI)
})

describe('topReactions', () => {
  it('orders by count and breaks ties by grid order', () => {
    const counts: Counts = { party: 3, heart: 3, fire: 5, clap: 1 }
    expect(topReactions(counts, 3)).toEqual([
      { emoji: 'fire', n: 5 },
      { emoji: 'heart', n: 3 },
      { emoji: 'party', n: 3 },
    ])
  })

  it('leaves out zero counts', () => {
    expect(topReactions({ heart: 0, joy: 2 }, 3)).toEqual([{ emoji: 'joy', n: 2 }])
  })
})

describe('pillReactions', () => {
  it('offers the first emoji in grid order on a post with no reactions', () => {
    expect(pillReactions({}, 3)).toEqual(['clap', 'heart', 'mindblown'])
  })

  it('puts the most used first and fills the rest from grid order without repeats', () => {
    expect(pillReactions({ skull: 2, heart: 1 }, 3)).toEqual(['skull', 'heart', 'clap'])
  })

  it('keeps only the most used when the post has more than fit', () => {
    expect(pillReactions({ party: 3, heart: 3, fire: 5, clap: 1 }, 3)).toEqual(['fire', 'heart', 'party'])
  })
})

describe('reader storage', () => {
  const memoryStorage = () => {
    const data = new Map<string, string>()
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
  }

  it('creates one lowercase UUID and keeps it', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    const id = readerId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(readerId()).toBe(id)
  })

  it('remembers the reader’s own reactions per slug', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    saveOwnReactions('a', new Set<EmojiName>(['heart', 'fire']))
    expect(ownReactions('a')).toEqual(new Set(['heart', 'fire']))
    expect(ownReactions('b')).toEqual(new Set())
  })

  it('falls back to memory when storage throws', () => {
    const throwing = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } }
    vi.stubGlobal('localStorage', throwing)
    const id = readerId()
    expect(readerId()).toBe(id)
    saveOwnReactions('a', new Set<EmojiName>(['joy']))
    expect(ownReactions('a')).toEqual(new Set(['joy']))
  })

  it('keeps state in memory when only writes throw', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('quota') } })
    const id = readerId()
    expect(readerId()).toBe(id)
    saveOwnReactions('q', new Set<EmojiName>(['fire']))
    expect(ownReactions('q')).toEqual(new Set(['fire']))
  })
})

describe('loadCounts', () => {
  it('resolves null on a network error', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch')
    })
    expect(await loadCounts('x')).toBeNull()
  })

  it('resolves null on a non-2xx', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 503 }))
    expect(await loadCounts('x')).toBeNull()
  })

  it('drops names the client does not know', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ counts: { heart: 2, poop: 9 } }))
    expect(await loadCounts('x')).toEqual({ heart: 2 })
  })
})

describe('createWriteQueue', () => {
  const deferred = () => {
    let resolve!: (c: Counts) => void
    let reject!: (e: Error) => void
    const promise = new Promise<Counts>((res, rej) => ((resolve = res), (reject = rej)))
    return { promise, resolve, reject }
  }
  const flush = () => new Promise((r) => setTimeout(r, 0))

  it('sends one write at a time and applies counts only when the queue is empty', async () => {
    const calls: [EmojiName, boolean, ReturnType<typeof deferred>][] = []
    const send = vi.fn((emoji: EmojiName, add: boolean) => {
      const d = deferred()
      calls.push([emoji, add, d])
      return d.promise
    })
    const settled = vi.fn()
    const enqueue = createWriteQueue(send, { settled, failed: vi.fn() })

    enqueue('heart', true)
    enqueue('heart', false)
    await flush()
    expect(send).toHaveBeenCalledTimes(1)

    calls[0][2].resolve({ heart: 1 })
    await flush()
    expect(send).toHaveBeenCalledTimes(2)
    expect(calls[1].slice(0, 2)).toEqual(['heart', false])
    expect(settled).not.toHaveBeenCalled()

    calls[1][2].resolve({})
    await flush()
    expect(settled).toHaveBeenCalledOnce()
    expect(settled).toHaveBeenCalledWith({})
  })

  it('reports a failed write and carries on with the next', async () => {
    const send = vi
      .fn<(e: EmojiName, a: boolean) => Promise<Counts>>()
      .mockRejectedValueOnce(new Error('500'))
      .mockResolvedValueOnce({ joy: 1 })
    const failed = vi.fn()
    const settled = vi.fn()
    const enqueue = createWriteQueue(send, { settled, failed })
    enqueue('fire', true)
    enqueue('joy', true)
    await flush()
    await flush()
    expect(failed).toHaveBeenCalledWith('fire', true)
    expect(settled).toHaveBeenCalledWith({ joy: 1 })
  })
})
