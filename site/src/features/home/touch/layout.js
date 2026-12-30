import { CURSOR_SIZE, NARROW, viewportDotScale } from './settings'
import { PORTRAIT } from './portraitData'

/* Stage box in canvas coordinates (the canvas is a fixed full-viewport overlay). */
export function readStage(stage, canvas) {
  const box = stage.getBoundingClientRect(), origin = canvas.getBoundingClientRect()
  return { x: box.left - origin.left, y: box.top - origin.top, w: box.width, h: box.height }
}

/* Fit both hands fully in the destination field, with room for scatter and the touch ripple. */
function fitHands(hands, w, h) {
  const padX = Math.max(10, w * 0.02), padY = Math.max(18, h * 0.04)
  return Math.min((w - padX * 2) / hands.spanX, (h - padY * 2) / hands.spanY)
}

/* Where the portrait lives: the open right field on desktop; the whole screen on phones, where the stage is only a strip. */
export const portraitField = (w) => (w.narrow ? { x: 0, y: 0, w: w.vw, h: w.vh } : w.dest)

export const inRect = (r, x, y) => x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h

/* Recompute everything that depends on where the stage is — cheap enough to run on scroll. */
export function layout(w) {
  const { hands } = w
  w.narrow = window.matchMedia(NARROW).matches
  w.coarse = window.matchMedia('(pointer: coarse)').matches
  const d = w.dest = readStage(w.stage, w.canvas)
  w.hs = fitHands(hands, d.w, d.h)
  w.dotScale = viewportDotScale(w.vw, w.vh)
  w.hx0 = d.x + d.w / 2 - hands.midX * w.hs     // screen x of artwork x = 0
  w.hy0 = d.y + d.h / 2 - hands.midY * w.hs
  const f = portraitField(w), { W, H } = PORTRAIT
  const room = f.h - 42                          // leave a line free for the caption
  w.scale = Math.min(room * 0.98 / (H + 190), f.w / (W + 330))
  w.ox = f.x + (f.w - W * w.scale) / 2
  w.oy = f.y + (room - (H + 190) * w.scale) * (f.h / f.w > 1.7 ? 0.5 : 0.85)
  const short = Math.min(f.w, f.h)
  w.big = short * 0.36
  w.radius = Math.max(42, Math.min(150, short * CURSOR_SIZE))
}
