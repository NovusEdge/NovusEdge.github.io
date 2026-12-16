import { useEffect, useSyncExternalStore } from 'react'

// The post on screen, if it takes reactions. The corner menu reads it, so counts load only on posts.
let slug: string | null = null
const listeners = new Set<() => void>()

export const getReactionsSlug = () => slug
export const setReactionsSlug = (next: string | null) => {
  if (next === slug) return
  slug = next
  listeners.forEach((l) => l())
}

export const useReactionsSlug = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    getReactionsSlug,
    () => null,
  )

export function usePublishReactionsSlug(next: string | null) {
  useEffect(() => {
    setReactionsSlug(next)
    return () => setReactionsSlug(null)
  }, [next])
}
