import { CURSOR_SIZE, PORTRAIT_ROOM, viewportDotScale } from './settings'
import { PORTRAIT } from './portraitData'

/* Stage box in canvas coordinates. Overlay canvas: viewport space. Contained canvas: poster space. */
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
export const isPoster = (stage) => !!stage && getComputedStyle(stage).position !== 'fixed'

export const isContained = (canvas) => canvas.classList.contains('is-in-stage')

export const inRect = (r, x, y) => x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h

/* Full-viewport overlay on <body>: dots can enter from the whole page. */
export function placeOverlay(canvas) {
  canvas.classList.remove('is-in-stage')
  if (canvas.parentNode !== document.body) document.body.appendChild(canvas)
}

/* After the phone journey settles, the same canvas lives in the poster so the compositor scrolls it with the page. */
export function placeInStage(canvas, stage) {
  canvas.classList.add('is-in-stage')
  const host = stage.querySelector('.home-touch-art') || stage
  if (canvas.parentNode !== host) host.appendChild(canvas)
}

/* Park on <body> before React unmounts the stage, so the session canvas (and its GL context) survives navigation. */
export const parkCanvas = placeOverlay

/* Recompute everything that depends on where the stage is — cheap enough to run every overlay frame on phones. */
export function layout(w) {
  const { hands } = w
  const d = w.dest = readStage(w.stage, w.canvas)
  w.hs = fitHands(hands, d.w, d.h)
  w.dotScale = viewportDotScale(w.vw, w.vh)
  w.hx0 = d.x + d.w / 2 - hands.midX * w.hs     // screen x of artwork x = 0
  w.hy0 = d.y + d.h / 2 - hands.midY * w.hs
  w.instantScatter = isPoster(w.stage)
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
