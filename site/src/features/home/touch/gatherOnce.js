/* The gather plays once per full page load. Coming back home through the hash router does not replay it. */
let consumed = false

export const shouldPlayGather = () => !consumed

/* Delay consumption so React Strict Mode's remount still sees the first-load intro. */
export function consumeGatherAfterPaint() {
  const id = window.setTimeout(() => { consumed = true }, 0)
  return () => window.clearTimeout(id)
}
