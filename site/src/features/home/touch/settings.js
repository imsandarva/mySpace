/* The Touch journey — every tunable in one place (values are the original piece's). */

export const DIVE_SECONDS = 6.5          // the fall into the point of touch
export const COLOR_SECONDS = 7.5         // colour rises through the portrait
export const HAND_ZOOM = 90              // how far we travel into the fingertips
export const CURSOR_SIZE = 0.11          // portrait cursor radius, as a share of the field's short side
export const CURSOR_FORCE = 300
export const MAX_ZOOM = 26, ZOOM_STEP = 1.8, ZOOM_HOLD = 3.6   // Z in, X out

export const HAND_IW = 1692              // hands artwork width
export const HAND_TX = 866, HAND_TY = 392 // the point of touch inside the hands artwork
export const NARROW = '(max-width: 980px)' // matches the stage breakpoint in touch.css

/* The story, in seconds after the fingers touch. Reduced motion collapses it to a short fade. */
export function storyTimes(still) {
  const SPARK_AT = 1.05, BEAT1 = 1.65, BEAT2 = 2.3, DIVE_AT = 2.95
  const FORMED = still ? 1.8 : DIVE_AT + DIVE_SECONDS
  const COLOR_AT = still ? 2.0 : FORMED + 0.9
  const END_AT = COLOR_AT + (still ? 1.8 : COLOR_SECONDS + 1.6)
  return { SPARK_AT, BEAT1, BEAT2, DIVE_AT, FORMED, COLOR_AT, END_AT }
}
