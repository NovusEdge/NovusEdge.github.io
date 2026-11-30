import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

// False while prerendering and during hydration, true on every client render after that.
// Gate client-only output (portals, anything read from document) on this, never on
// `typeof document`: the hydrating render must produce exactly the prerendered HTML.
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false)
}
