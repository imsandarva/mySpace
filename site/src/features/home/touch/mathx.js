/* Tiny scalar helpers shared by the story, camera and dot physics. */

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
export const mix = (a, b, t) => a + (b - a) * t
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const sm5 = (t) => t * t * t * (t * (t * 6 - 15) + 10)
