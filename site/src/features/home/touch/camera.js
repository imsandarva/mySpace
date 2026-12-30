import { clamp } from './mathx'
import { MAX_ZOOM, ZOOM_HOLD, ZOOM_STEP } from './settings'

/* Zoom and pan over the whole canvas, on critically damped springs. */
export const createCam = () => ({ lz: 0, v: 0, target: 0, stiff: 9, x: 0, y: 0, vx: 0, vy: 0, homing: false })
export const resetCam = (cam) => Object.assign(cam, createCam())
export const zoomNow = (w) => Math.exp(w.cam.lz)
const LMAX = Math.log(MAX_ZOOM)

/* Ease the view back inside the page. */
export function clampPan(w, k) {
  const { cam } = w, Z = zoomNow(w), tx = clamp(cam.x, w.vw * (1 - Z), 0), ty = clamp(cam.y, w.vh * (1 - Z), 0)
  if (tx !== cam.x) cam.vx *= 1 - k
  if (ty !== cam.y) cam.vy *= 1 - k
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k
  if (Math.abs(tx - cam.x) < 0.05) cam.x = tx
  if (Math.abs(ty - cam.y) < 0.05) cam.y = ty
}

export function nudge(w, dLog, stiff, homing) {
  if (!w.ready) return
  const { cam } = w
  cam.target = clamp(cam.target + dLog, 0, LMAX)
  cam.stiff = stiff; cam.homing = homing; cam.vx = cam.vy = 0
}

/* Rubber-bands past the edges. */
export function pan(w, dx, dy) {
  const { cam } = w, Z = zoomNow(w)
  if (cam.x > 0 || cam.x < w.vw * (1 - Z)) dx *= 0.35
  if (cam.y > 0 || cam.y < w.vh * (1 - Z)) dy *= 0.35
  cam.x += dx; cam.y += dy
}

/* Advances the camera one frame; true when the view moved. */
export function updateCamera(w, dt) {
  const { cam, held } = w, bx = cam.x, by = cam.y, bz = cam.lz
  for (const key of ['z', 'x']) {
    if (held[key] === null) continue
    held[key] += dt
    if (held[key] > 0.2) nudge(w, (key === 'z' ? 1 : -1) * Math.log(ZOOM_HOLD) * dt, 9, key === 'x')
  }
  const before = zoomNow(w)
  const k0 = cam.stiff, e = Math.exp(-k0 * dt), d = cam.lz - cam.target, tmp = (cam.v + k0 * d) * dt
  cam.v = (cam.v - k0 * tmp) * e
  cam.lz = cam.target + (d + tmp) * e
  if (cam.lz < 0) { cam.lz = 0; cam.v = 0 }
  if (cam.lz > LMAX) { cam.lz = LMAX; cam.v = 0 }
  if (Math.abs(cam.lz - cam.target) < 1e-4 && Math.abs(cam.v) < 1e-3) { cam.lz = cam.target; cam.v = 0 }
  const Z = zoomNow(w)
  if (Z !== before) {
    if (cam.homing && before > 1.000001) { const k = (Z - 1) / (before - 1); cam.x *= k; cam.y *= k }   // zooming out glides straight home
    else { const ax = w.mouse.known ? w.mouse.x : w.vw / 2, ay = w.mouse.known ? w.mouse.y : w.vh / 2, k = Z / before; cam.x = ax - (ax - cam.x) * k; cam.y = ay - (ay - cam.y) * k }   // the point under the cursor stays under it
  }
  if (!w.drag && !w.pinch) {                       // momentum after a drag
    if (cam.vx || cam.vy) {
      pan(w, cam.vx * dt, cam.vy * dt)
      const f = Math.exp(-dt * 4.2); cam.vx *= f; cam.vy *= f
      if (Math.hypot(cam.vx, cam.vy) < 4) cam.vx = cam.vy = 0
    }
    clampPan(w, 1 - Math.exp(-dt * 14))
  }
  if (cam.lz === 0) cam.x = cam.y = 0
  return cam.x !== bx || cam.y !== by || cam.lz !== bz
}
