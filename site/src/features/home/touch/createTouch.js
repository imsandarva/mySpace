import { decodeHands, HAND_SPLIT_X } from './decodeHands'
import { createTouchGl, fitCanvas } from './touchGl'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/* Fit both hands fully in the destination field, with room for scatter and the touch ripple. */
function fitScale(hands, w, h) {
  const padX = Math.max(10, w * 0.02), padY = Math.max(18, h * 0.04)
  return Math.min((w - padX * 2) / hands.spanX, (h - padY * 2) / hands.spanY)
}

function readStage(stage, canvas) {
  const box = stage.getBoundingClientRect()
  const origin = canvas.getBoundingClientRect()
  return { x: box.left - origin.left, y: box.top - origin.top, w: box.width, h: box.height }
}

function inStage(stage, x, y) {
  return x >= stage.x && y >= stage.y && x <= stage.x + stage.w && y <= stage.y + stage.h
}

/* Dots begin across the whole viewport, then travel into the right-hand field. */
function seed(hands, W, H, still) {
  const { N, hx, hy } = hands
  const sx = new Float32Array(N), sy = new Float32Array(N), del = new Float32Array(N)
  const dur = new Float32Array(N), bend = new Float32Array(N), ph = new Float32Array(N)
  const ea = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    sx[i] = (Math.random() * 1.2 - 0.1) * W
    sy[i] = (Math.random() * 1.2 - 0.1) * H
    const near = 1 - Math.min(1, Math.hypot(hx[i] - HAND_SPLIT_X, hy[i] - 392) / 850)
    del[i] = 0.6 + near * 2.4 + Math.random() * 1.1
    dur[i] = 2.8 + Math.random() * 1.4
    bend[i] = 0.1 + Math.random() * 0.22
    ph[i] = Math.random() * 6.283
    const e = clamp01(Math.min(hx[i], 1692 - hx[i]) / 170)
    ea[i] = e * e * (3 - 2 * e)
  }
  return { sx, sy, del, dur, bend, ph, ea, T: still ? 20 : 0, reach: 0, rv: 0, hit: -99, armed: true, auto: !still }
}

export async function createTouch(canvas, handsUrl, { stage, onReady, playIntro = true } = {}) {
  const hands = decodeHands(await fetch(handsUrl).then((r) => r.arrayBuffer()))
  const gpu = createTouchGl(canvas, hands.N * 16)
  if (!gpu || !stage) return null

  const { N, hx, hy, hr } = hands
  const ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N)
  const buf = new Float32Array(N * 4)
  const quiet = reduced()
  const still = quiet || !playIntro
  let { W, H } = fitCanvas(canvas, gpu)
  let dest = readStage(stage, canvas)
  let scale = fitScale(hands, dest.w, dest.h)
  let state = seed(hands, W, H, still)
  let mx = -1e4, my = -1e4, px = -1e4, py = -1e4, hold = false
  let raf = 0, last = performance.now(), alive = true, hinted = false

  const local = (e) => {
    const box = canvas.getBoundingClientRect()
    mx = e.clientX - box.left
    my = e.clientY - box.top
    if (px < -999) { px = mx; py = my }
  }
  const gone = () => { hold = false; mx = my = px = py = -1e4 }
  const replay = () => {
    dest = readStage(stage, canvas)
    scale = fitScale(hands, dest.w, dest.h)
    state = seed(hands, W, H, quiet)
    ox.fill(0); oy.fill(0); vx.fill(0); vy.fill(0)
    hinted = false
    onReady?.(false)
  }

  const onMove = (e) => local(e)
  const onDown = (e) => {
    local(e)
    if (!inStage(dest, mx, my)) return
    hold = true
    state.auto = false
  }
  const onUp = (e) => { hold = false; if (e.pointerType === 'touch') gone() }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', gone)

  const resize = () => {
    ;({ W, H } = fitCanvas(canvas, gpu))
    dest = readStage(stage, canvas)
    scale = fitScale(hands, dest.w, dest.h)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  ro.observe(stage)
  window.addEventListener('scroll', resize, { passive: true })

  const frame = (now) => {
    if (!alive) return
    raf = requestAnimationFrame(frame)
    if (document.hidden || W < 2 || H < 2 || dest.w < 2 || dest.h < 2) { last = now; return }
    const dt = Math.min(0.033, (now - last) / 1000)
    last = now
    state.T += dt
    if (!hinted && state.T > 8.4) { hinted = true; onReady?.(true) }

    const want = (hold && state.T > 5) || (state.auto && state.T > 7.4 && state.T < 10.2) ? 1 : 0
    state.rv += ((want - state.reach) * 13 - state.rv * 6.8) * dt
    state.reach += state.rv * dt
    if (state.armed && state.reach > 0.965) { state.armed = false; state.hit = state.T }
    if (state.reach < 0.5) state.armed = true

    let pvx = 0, pvy = 0
    const on = mx > -999
    if (on) {
      pvx = (mx - px) / dt; pvy = (my - py) / dt; px = mx; py = my
      const sp = Math.hypot(pvx, pvy)
      if (sp > 2500) { pvx *= 2500 / sp; pvy *= 2500 / sp }
    }

    const R = Math.max(55, Math.min(120, 150 * scale)), R2 = R * R
    const br = Math.sin(state.T * 0.75) * 2.6 * (1 - clamp01(state.reach))
    const lx = 18 * state.reach + br, ly = -16 * state.reach - br * 0.5
    const rx = -18 * state.reach - br, ry = 16 * state.reach + br * 0.5
    const age = state.T - state.hit, wave = age < 3.2
    const wr = age * 620 * Math.max(scale, 0.45), amp = wave ? 13 * Math.exp(-age * 1.25) : 0
    const cx = dest.x + dest.w / 2 + (HAND_SPLIT_X - hands.midX) * scale
    const cy = dest.y + dest.h / 2 + (392 - hands.midY) * scale

    for (let i = 0; i < N; i++) {
      const left = hx[i] < HAND_SPLIT_X
      const tx = dest.x + dest.w / 2 + (hx[i] + (left ? lx : rx) - hands.midX) * scale
      const ty = dest.y + dest.h / 2 + (hy[i] + (left ? ly : ry) - hands.midY) * scale
      const t = clamp01((state.T - state.del[i]) / state.dur[i])
      const k = ease(t)
      let x = tx, y = ty
      if (t < 1) {
        const drift = (1 - k) * 14
        const ax = state.sx[i] + Math.sin(state.T * 0.6 + state.ph[i]) * drift
        const ay = state.sy[i] + Math.cos(state.T * 0.5 + state.ph[i]) * drift
        const dx = tx - ax, dy = ty - ay, c = Math.sin(Math.PI * k) * state.bend[i]
        x = ax + dx * k - dy * c
        y = ay + dy * k + dx * c
      } else {
        x += Math.sin(state.T * 1.3 + state.ph[i]) * 0.35
        y += Math.cos(state.T * 1.1 + state.ph[i] * 1.7) * 0.35
      }
      const rad = Math.max(0.5, hr[i] * scale)
      let boost = 0
      if (on) {
        const ex = x + ox[i] - mx, ey = y + oy[i] - my, d2 = ex * ex + ey * ey
        if (d2 < R2) {
          const d = Math.sqrt(d2) + 0.01, f = (1 - d / R) ** 2, push = f * 7500
          vx[i] += (ex / d * push - ey / d * push * 0.25 + pvx * f * 9) * dt
          vy[i] += (ey / d * push + ex / d * push * 0.25 + pvy * f * 9) * dt
        }
      }
      const stiff = 30 + (state.ph[i] * 3.1) % 22
      vx[i] += (-ox[i] * stiff - vx[i] * 6.5) * dt
      vy[i] += (-oy[i] * stiff - vy[i] * 6.5) * dt
      ox[i] += vx[i] * dt
      oy[i] += vy[i] * dt
      if (wave) {
        const qx = x - cx, qy = y - cy, q = Math.sqrt(qx * qx + qy * qy) + 0.01, g = (q - wr) / 38
        if (g > -3 && g < 3) { const w = Math.exp(-g * g) * amp; x += qx / q * w; y += qy / q * w; boost = w / 22 }
      }
      const j = i * 4
      buf[j] = x + ox[i]
      buf[j + 1] = y + oy[i]
      buf[j + 2] = rad * (0.8 + 0.2 * k) * (1 + boost)
      buf[j + 3] = Math.min(1, state.T / 1.4) * (0.45 + 0.55 * k) * (1 - k + k * state.ea[i])
    }

    gpu.gl.bufferSubData(gpu.gl.ARRAY_BUFFER, 0, buf)
    gpu.gl.clear(gpu.gl.COLOR_BUFFER_BIT)
    gpu.gl.drawArrays(gpu.gl.POINTS, 0, N)
  }

  raf = requestAnimationFrame(frame)

  return {
    replay,
    destroy() {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', gone)
      window.removeEventListener('scroll', resize)
    },
  }
}
