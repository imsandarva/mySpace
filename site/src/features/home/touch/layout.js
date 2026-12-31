import { CURSOR_SIZE, PORTRAIT_ROOM, viewportDotScale } from './settings'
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

/* Where the portrait lives: always the stage — the open right field on desktop, the poster above the name on phones. */
export const portraitField = (w) => w.dest

/* CSS decides where the stage sits; the engine only follows. In the page flow it is the poster, not the fixed side field. */
const isPoster = (stage) => getComputedStyle(stage).position !== 'fixed'

export const inRect = (r, x, y) => x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h

/* Recompute everything that depends on where the stage is — cheap enough to run on scroll. */
export function layout(w) {
  const { hands } = w
  const d = w.dest = readStage(w.stage, w.canvas)
  w.hs = fitHands(hands, d.w, d.h)
  w.dotScale = viewportDotScale(w.vw, w.vh)
  w.hx0 = d.x + d.w / 2 - hands.midX * w.hs     // screen x of artwork x = 0
  w.hy0 = d.y + d.h / 2 - hands.midY * w.hs
  const f = portraitField(w), { W, H } = PORTRAIT
  const room = f.h - 42                          // leave a line free for the caption
  const [padW, padH] = PORTRAIT_ROOM[isPoster(w.stage) ? 'poster' : 'field']
  w.scale = Math.min(room * 0.98 / (H + padH), f.w / (W + padW))
  w.ox = f.x + (f.w - W * w.scale) / 2
  w.oy = f.y + (room - (H + padH) * w.scale) * (f.h / f.w > 1.7 ? 0.5 : 0.85)
  const short = Math.min(f.w, f.h)
  w.big = short * 0.36
  w.radius = Math.max(42, Math.min(150, short * CURSOR_SIZE))
}
