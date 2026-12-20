import { useHydrated } from './use-hydrated'

let cached: boolean | undefined

// three.js and ogl throw from inside a React effect when they cannot get a context,
// and the site has no error boundary, so one unguarded canvas blanks the whole app.
// Call this after hydration (useHydrated or an effect), never during render on the server.
export function hasWebGL() {
  if (cached !== undefined) return cached
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    cached = !!gl
  } catch {
    cached = false
  }
  return cached
}

// True once hydrated in a browser without WebGL, so a component can swap its shader
// for a still. False during the prerender and the hydrating render, which keeps both
// producing the same HTML.
export function useNoWebGL() {
  const hydrated = useHydrated()
  return hydrated && !hasWebGL()
}
