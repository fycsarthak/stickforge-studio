// three.js r163+ needs WebGL **2**, so that is what we test for.
// The result is cached: Hero re-renders on every scramble frame and
// the old version created a throwaway GL context each time (leaking
// contexts until the browser started killing them).
let cached

export function hasWebGL() {
  if (cached !== undefined) return cached
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    cached = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    cached = false
  }
  return cached
}
