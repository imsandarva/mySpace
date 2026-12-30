import { clamp } from './mathx'
import { CURSOR_FORCE } from './settings'
import { zoomNow } from './camera'

/* Cursor physics for the portrait: dots near the pointer are shoved and swirled, then ring back
   on exact damped springs (16 stiffness classes, solved analytically so any frame rate is stable). */
export function createSimulation() {
  const M = Array.from({ length: 16 }, () => new Float64Array(4))
  let moving = false

  /* Advances the offsets by dt; true when any dot moved this frame (so the GPU buffer must be re-sent). */
  return function simulate(w, dt) {
    if (w.still) return false
    const { off, vel, hx, hy, klass, N } = w.portrait, { ptr, cam } = w
    const Z = zoomNow(w), power = w.drag || w.pinch ? 0 : clamp(1 - cam.lz / Math.log(1.3), 0, 1)
    const curX = (ptr.x - cam.x) / Z, curY = (ptr.y - cam.y) / Z
    const prevX = (ptr.lx - cam.x) / Z, prevY = (ptr.ly - cam.y) / Z
    const live = ptr.on && power > 0
    if (ptr.on) {
      let vx = (ptr.x - ptr.lx) / dt, vy = (ptr.y - ptr.ly) / dt
      const m = Math.hypot(vx, vy); if (m > 2200) { vx *= 2200 / m; vy *= 2200 / m }
      const k = 1 - Math.exp(-dt * 18)
      ptr.vx += (vx - ptr.vx) * k; ptr.vy += (vy - ptr.vy) * k
    }
    if (!live && !moving) { if (ptr.on) { ptr.lx = ptr.x; ptr.ly = ptr.y } return false }
    const steps = Math.max(1, Math.ceil(dt * 90 - 0.01)), h = dt / steps
    for (let c = 0; c < 16; c++) {
      const wn = 6.5 + c * 0.42, z = 0.52 + ((c * 7) % 16) * 0.014, wd = wn * Math.sqrt(1 - z * z)
      const E = Math.exp(-z * wn * h), cs = Math.cos(wd * h), sn = Math.sin(wd * h)
      M[c][0] = E * (cs + z * wn / wd * sn); M[c][1] = E * sn / wd
      M[c][2] = -E * wn * wn / wd * sn;      M[c][3] = E * (cs - z * wn / wd * sn)
    }
    let any = false
    const R = w.radius, R2 = R * R
    for (let step = 0; step < steps; step++) {
      const a = step / steps, b = (step + 1) / steps
      const ax = prevX + (curX - prevX) * a, ay = prevY + (curY - prevY) * a
      const sx = (curX - prevX) * (b - a), sy = (curY - prevY) * (b - a), sl = sx * sx + sy * sy
      for (let i = 0, j = 0; i < N; i++, j += 2) {
        let px = off[j], py = off[j + 1], vx = vel[j], vy = vel[j + 1], near = false
        if (live) {
          const x = w.ox + hx[i] * w.scale + px, y = w.oy + hy[i] * w.scale + py
          let u = sl > 0 ? ((x - ax) * sx + (y - ay) * sy) / sl : 0; u = u < 0 ? 0 : u > 1 ? 1 : u
          const dx = x - ax - sx * u, dy = y - ay - sy * u, d2 = dx * dx + dy * dy
          if (d2 < R2) {
            near = true
            const d = Math.sqrt(d2) + 1e-3, f = (1 - d / R) * (1 - d / R), nx = dx / d, ny = dy / d
            const F = CURSOR_FORCE * R * f * h * power, g = 0.6 + 0.8 * ((i * 0.618034) % 1)
            vx += (nx - ny * 0.7) * F * g; vy += (ny + nx * 0.7) * F * g
            const pull = (1 - Math.exp(-7 * f * h)) * power
            vx += (ptr.vx - vx) * pull; vy += (ptr.vy - vy) * pull
          }
        }
        if (!near && px === 0 && py === 0 && vx === 0 && vy === 0) continue
        const m = M[klass[i]]
        let nx = m[0] * px + m[1] * vx, ny = m[0] * py + m[1] * vy
        let nvx = m[2] * px + m[3] * vx, nvy = m[2] * py + m[3] * vy
        if (!near && Math.abs(nx) + Math.abs(ny) < 0.03 && Math.abs(nvx) + Math.abs(nvy) < 0.3) { nx = ny = nvx = nvy = 0 }
        else any = true
        off[j] = nx; off[j + 1] = ny; vel[j] = nvx; vel[j + 1] = nvy
      }
    }
    if (ptr.on) { ptr.lx = ptr.x; ptr.ly = ptr.y }
    const changed = any || moving
    moving = any
    return changed
  }
}
