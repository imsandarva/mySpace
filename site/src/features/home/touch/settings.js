/* The Touch journey — every tunable in one place (values are the original piece's). */

export const DIVE_SECONDS = 6.5          // the fall into the point of touch
export const COLOR_SECONDS = 7.5         // colour rises through the portrait
export const HAND_ZOOM = 90              // story dive: fly-through at the fingertips (not user zoom)
export const CURSOR_SIZE = 0.11
export const CURSOR_FORCE = 300

/* Extra artwork units kept clear around the portrait's own 1024×1536 frame — the dust of the shoulders and jacket — as [sideways, vertical].
   The poster trims the sides a little: the shoulders may leave the screen edges, the face stays whole. */
export const PORTRAIT_ROOM = { field: [330, 190], poster: [230, 190] }

export const HAND_IW = 1692              // hands artwork width
export const HAND_IH_FIT = 560           // original full-viewport vertical fit constant
export const HAND_NARROW_VW = 1150       // portrait-layout: hs = vw / this
export const HAND_TX = 866, HAND_TY = 392 // the point of touch inside the hands artwork

/* Dot size in the original piece: viewport-based, not tied to the hands destination box. */
export function viewportDotScale(vw, vh) {
  return vw > vh ? Math.min(vw / HAND_IW, vh * 0.8 / HAND_IH_FIT) : vw / HAND_NARROW_VW
}

/* The story, in seconds after the fingers touch. Reduced motion collapses it to a short fade. */
export function storyTimes(still) {
  const SPARK_AT = 1.05, BEAT1 = 1.65, BEAT2 = 2.3, DIVE_AT = 2.95
  const FORMED = still ? 1.8 : DIVE_AT + DIVE_SECONDS
  const COLOR_AT = still ? 2.0 : FORMED + 0.9
  const END_AT = COLOR_AT + (still ? 1.8 : COLOR_SECONDS + 1.6)
  return { SPARK_AT, BEAT1, BEAT2, DIVE_AT, FORMED, COLOR_AT, END_AT }
}
