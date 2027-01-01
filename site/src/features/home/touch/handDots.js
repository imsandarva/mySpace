import { clamp, mix, sm, sm5 } from './mathx'
import { HAND_IW, HAND_TX, HAND_TY, HAND_ZOOM } from './settings'
import { advanceReach } from './story'

/* Per-dot state for the stipple hands: where each dot starts, how it travels, how the cursor has pushed it. */
export function createHandDots(hands) {
  const { N, hx, hy, hr } = hands, F = () => new Float32Array(N)
  const d = { N, hx, hy, hr, ea: F(), sx: F(), sy: F(), del: F(), dur: F(), bend: F(), ph: F(), ox: F(), oy: F(), vx: F(), vy: F(), kz: F(), buf: new Float32Array(N * 5) }
  for (let i = 0; i < N; i++) {
    const e = clamp(Math.min(hx[i], HAND_IW - hx[i]) / 170, 0, 1)
    d.ea[i] = e * e * (3 - 2 * e)               // edges of the artwork fade out
    d.ph[i] = Math.random() * 6.283
    d.kz[i] = 0.7 + 0.9 * Math.pow(Math.random(), 1.5)   // depth layer for the dive
  }
  return d
}

/* Dots begin across the whole canvas. Desktop staggers visibility + travel; phones show the full scatter immediately (travel still eases in). */
export function seedHandDots(d, vw, vh, instantScatter = false) {
  for (let i = 0; i < d.N; i++) {
    d.sx[i] = (Math.random() * 1.2 - 0.1) * vw; d.sy[i] = (Math.random() * 1.2 - 0.1) * vh
    const near = 1 - Math.min(1, Math.hypot(d.hx[i] - HAND_TX, d.hy[i] - HAND_TY) / 850)
    d.del[i] = instantScatter ? near * 0.55 + Math.random() * 0.25 : 0.6 + near * 2.4 + Math.random() * 1.1
    d.dur[i] = 2.8 + Math.random() * 1.4; d.bend[i] = 0.1 + Math.random() * 0.22
  }
  d.ox.fill(0); d.oy.fill(0); d.vx.fill(0); d.vy.fill(0)
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/* Fills d.buf with the visible dots for this frame and returns how many. */
export function updateHands(w, S, dt) {
  const d = w.hd, { hs, T } = w
  advanceReach(w, dt)
  const gone = w.still ? sm(0.2, 1.2, S.tau) : sm(0.55, 0.86, S.u)
  if (gone >= 1) return 0
  const hands = w.journey === null ? 1 : 1 - sm(0, 0.8, S.tau)           // the cursor lets go once they touch
  const { hand } = w
  let pvx = 0, pvy = 0
  const on = hand.x > -999 && hands > 0
  if (on && dt > 0) {
    pvx = (hand.x - hand.px) / dt; pvy = (hand.y - hand.py) / dt; hand.px = hand.x; hand.py = hand.y
    const sp = Math.hypot(pvx, pvy); if (sp > 2500) { pvx *= 2500 / sp; pvy *= 2500 / sp }
  }
  const R = Math.max(55, Math.min(120, 150 * hs)), R2 = R * R
  const br = Math.sin(T * 0.75) * 2.6 * (1 - clamp(w.reach, 0, 1))
  const lx = 18 * w.reach + br, ly = -16 * w.reach - br * 0.5, rx = -18 * w.reach - br, ry = 16 * w.reach + br * 0.5
  const live = w.waves.filter((v) => T >= v.t && T - v.t < 3.2).map((v) => ({ r: (T - v.t) * 620 * Math.max(hs, 0.45), amp: v.amp * Math.exp(-(T - v.t) * 1.25) }))
  const L = w.still ? 0 : Math.log(HAND_ZOOM) * sm5(S.u)
  const aperture = w.still ? 0 : S.u > 0 ? mix(S.disc * 2.4, S.disc * 1.5, sm(0, 0.3, S.u)) : S.disc * 2.4
  const moved = L > 0 || aperture > 0
  const layers = sm(0.12, 0.45, S.u)
  const { vw, vh } = w
  let n = 0
  for (let i = 0; i < d.N; i++) {
    const left = d.hx[i] < HAND_TX
    const tx = w.hx0 + (d.hx[i] + (left ? lx : rx)) * hs, ty = w.hy0 + (d.hy[i] + (left ? ly : ry)) * hs
    let t = (T - d.del[i]) / d.dur[i]; t = t < 0 ? 0 : t > 1 ? 1 : t
    const k = ease(t)
    let x = tx, y = ty
    if (t < 1) {
      const drift = (1 - k) * 14, ax = d.sx[i] + Math.sin(T * 0.6 + d.ph[i]) * drift, ay = d.sy[i] + Math.cos(T * 0.5 + d.ph[i]) * drift
      const dx = tx - ax, dy = ty - ay, c = Math.sin(Math.PI * k) * d.bend[i]
      x = ax + dx * k - dy * c; y = ay + dy * k + dx * c
    } else { x += Math.sin(T * 1.3 + d.ph[i]) * 0.35; y += Math.cos(T * 1.1 + d.ph[i] * 1.7) * 0.35 }
    const rs = mix(w.dotScale, hs, k)   // scatter: original viewport stipple size; formed: fits the stage
    let rad = Math.max(0.5, d.hr[i] * rs), boost = 0
    if (on) {
      const ex = x + d.ox[i] - hand.x, ey = y + d.oy[i] - hand.y, d2 = ex * ex + ey * ey
      if (d2 < R2) {
        const dd = Math.sqrt(d2) + 0.01; let f = 1 - dd / R; f *= f
        const push = f * 7500 * hands
        d.vx[i] += (ex / dd * push - ey / dd * push * 0.25 + pvx * f * 9 * hands) * dt
        d.vy[i] += (ey / dd * push + ex / dd * push * 0.25 + pvy * f * 9 * hands) * dt
      }
    }
    const stiff = 30 + (d.ph[i] * 3.1) % 22
    d.vx[i] += (-d.ox[i] * stiff - d.vx[i] * 6.5) * dt; d.vy[i] += (-d.oy[i] * stiff - d.vy[i] * 6.5) * dt
    d.ox[i] += d.vx[i] * dt; d.oy[i] += d.vy[i] * dt
    for (let m = 0; m < live.length; m++) {          // the touch ripple
      const qx = x - S.tx, qy = y - S.ty, q = Math.sqrt(qx * qx + qy * qy) + 0.01, g = (q - live[m].r) / 38
      if (g > -3 && g < 3) { const v = Math.exp(-g * g) * live[m].amp; x += qx / q * v; y += qy / q * v; boost += v / 22 }
    }
    x += d.ox[i]; y += d.oy[i]
    rad *= (0.8 + 0.2 * k) * (1 + boost)
    const instant = w.instantScatter && !w.still
    const rise = instant ? 1 : Math.min(1, T / 1.4) * (0.45 + 0.55 * k)
    let alpha = rise * (1 - k + k * d.ea[i]), soft = 0
    if (moved) {
      // fly through the hands: nearer layers rush past faster, and blur like a lens
      const Z = L > 0 ? Math.exp(L * (1 + (d.kz[i] - 1) * layers)) : 1
      const dx = (x - S.tx) * Z, dy = (y - S.ty) * Z
      const dist = Math.sqrt(dx * dx + dy * dy) + 0.001, nd = Math.sqrt(dist * dist + aperture * aperture), q = nd / dist
      x = S.cx + dx * q; y = S.cy + dy * q
      if (L > 0) { rad *= Math.pow(Z, 0.72); soft = Math.max(0, rad - 5) * 0.4; alpha /= 1 + Math.max(0, rad - 9) / 26 }
    }
    alpha *= 1 - gone
    const reachPx = rad + soft + 2
    if (alpha < 0.004 || x < -reachPx || y < -reachPx || x > vw + reachPx || y > vh + reachPx) continue
    const o = n * 5
    d.buf[o] = x; d.buf[o + 1] = y; d.buf[o + 2] = rad; d.buf[o + 3] = alpha; d.buf[o + 4] = soft; n++
  }
  return n
}
