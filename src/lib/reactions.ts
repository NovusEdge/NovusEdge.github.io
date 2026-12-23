// Grid order, chosen by the owner. The names are the API's values: renaming one is a data
// migration in workers/reactions, and reactions.test.ts checks both lists match.
export const EMOJI = ['clap', 'heart', 'mindblown', 'joy', 'sob', 'sparkles', 'dancer', 'wilted', 'thinking', 'skull', 'moai', 'fire', 'party'] as const
export type EmojiName = (typeof EMOJI)[number]
export type Counts = Partial<Record<EmojiName, number>>

const API = import.meta.env.VITE_REACTIONS_API ?? 'https://api.khimani.dev'
const READER_KEY = 'reactions:reader'
const OWN_KEY = (slug: string) => `reactions:own:${slug}`

export function topReactions(counts: Counts, k: number) {
  return EMOJI.map((emoji) => ({ emoji, n: counts[emoji] ?? 0 }))
    .filter((r) => r.n > 0)
    .sort((a, b) => b.n - a.n) // stable sort keeps grid order on ties
    .slice(0, k)
}

// The corner pill always offers k emoji, so a post with no reactions still shows something to tap:
// the most used first, then grid order for the slots the post has not filled.
export function pillReactions(counts: Counts, k: number): EmojiName[] {
  const top = topReactions(counts, k).map((r) => r.emoji)
  return [...top, ...EMOJI.filter((emoji) => !top.includes(emoji))].slice(0, k)
}

// Blocked storage (Safari private mode, strict settings, full quota) throws on write, and
// sometimes only on write while reads return null; a value that failed to persist lives in
// memory for the session, and reads check it first so it is not lost.
const memory = new Map<string, string>()
function read(key: string) {
  const held = memory.get(key)
  if (held !== undefined) return held
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
    memory.delete(key)
  } catch {
    memory.set(key, value)
  }
}

export function readerId() {
  const existing = read(READER_KEY)
  if (existing) return existing
  const id = crypto.randomUUID()
  write(READER_KEY, id)
  return id
}

export function ownReactions(slug: string): Set<EmojiName> {
  try {
    const parsed: unknown = JSON.parse(read(OWN_KEY(slug)) ?? '[]')
    return new Set(Array.isArray(parsed) ? parsed.filter((e): e is EmojiName => EMOJI.includes(e)) : [])
  } catch {
    return new Set()
  }
}

export const saveOwnReactions = (slug: string, own: Set<EmojiName>) => write(OWN_KEY(slug), JSON.stringify([...own]))

function known(counts: Record<string, number>): Counts {
  return Object.fromEntries(Object.entries(counts).filter(([e]) => (EMOJI as readonly string[]).includes(e)))
}

// No custom header: a simple CORS request, so a view costs one Worker request and no preflight.
export async function loadCounts(slug: string): Promise<Counts | null> {
  try {
    const res = await fetch(`${API}/reactions/${slug}`)
    if (!res.ok) return null
    return known(((await res.json()) as { counts: Record<string, number> }).counts)
  } catch {
    return null
  }
}

export async function sendReaction(slug: string, emoji: EmojiName, add: boolean): Promise<Counts> {
  const res = await fetch(`${API}/reactions/${slug}/${emoji}`, {
    method: add ? 'PUT' : 'DELETE',
    headers: { 'X-Reader': readerId() },
  })
  if (!res.ok) throw new Error(`reaction ${res.status}`)
  return known(((await res.json()) as { counts: Record<string, number> }).counts)
}

// One write in flight per post. Server counts are applied only once the queue drains, so a
// late response to an earlier write never overwrites the optimistic state of a later one.
export function createWriteQueue(
  send: (emoji: EmojiName, add: boolean) => Promise<Counts>,
  on: { settled: (counts: Counts) => void; failed: (emoji: EmojiName, add: boolean) => void },
) {
  let tail: Promise<void> = Promise.resolve()
  let pending = 0
  return (emoji: EmojiName, add: boolean) => {
    pending++
    tail = tail.then(async () => {
      let counts: Counts | null = null
      try {
        counts = await send(emoji, add)
      } catch {
        on.failed(emoji, add)
      }
      pending--
      if (pending === 0 && counts) on.settled(counts)
    })
  }
}
