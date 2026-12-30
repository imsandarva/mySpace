import { clamp } from './mathx'
import { ZOOM_STEP } from './settings'
import { nudge, pan } from './camera'
import { inRect, portraitField } from './layout'

const INTERACTIVE = 'a,button,input,textarea,select,[contenteditable]'

/* Pointer, keyboard and wheel for the whole piece. Listeners sit on the window because the canvas is a
   click-through overlay; each handler only claims events that belong to the artwork. */
export function attachInput(w) {
  const { canvas } = w
  const local = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  const zoomed = () => w.cam.target > 0.02
  const inField = (x, y) => inRect(w.dest, x, y) || inRect(portraitField(w), x, y)
  const mine = (e, x, y) => !e.target.closest?.(INTERACTIVE) && (inField(x, y) || zoomed() || w.immersive)

  const move = (e) => {
    const [x, y] = local(e), { ptr, hand, mouse } = w
    if (!ptr.on) { ptr.lx = x; ptr.ly = y; ptr.vx = ptr.vy = 0 }
    ptr.on = true; ptr.x = x; ptr.y = y
    mouse.x = x; mouse.y = y; mouse.known = true
    hand.x = x; hand.y = y; if (hand.px < -999) { hand.px = x; hand.py = y }
  }
  const leave = () => { w.ptr.on = false; w.hold = false; const h = w.hand; h.x = h.y = h.px = h.py = -1e4 }
  const pinchState = () => { const [a, b] = [...w.touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }

  const onDown = (e) => {
    const [x, y] = local(e)
    if (!mine(e, x, y)) return
    if (e.pointerType === 'touch') w.touches.set(e.pointerId, { x, y })
    if (w.touches.size === 2 && w.ready) { w.pinch = pinchState(); w.drag = null; leave(); return }
    move(e)
    if (w.journey === null) { if (!inRect(w.dest, x, y)) return; w.hold = true; w.auto = false }   // holding only counts on the hands
    w.cam.vx = w.cam.vy = 0
    if (zoomed() && e.button === 0) w.drag = { id: e.pointerId, x, y, time: e.timeStamp }
  }
  const onMove = (e) => {
    const [x, y] = local(e)
    if (w.touches.has(e.pointerId)) w.touches.set(e.pointerId, { x, y })
    if (w.pinch && w.touches.size === 2) {
      const p = pinchState()
      w.mouse.x = p.x; w.mouse.y = p.y; w.mouse.known = true
      pan(w, p.x - w.pinch.x, p.y - w.pinch.y)
      nudge(w, Math.log(p.d / w.pinch.d), 28, false)
      w.pinch = p; return
    }
    move(e)
    const { drag } = w
    if (drag && drag.id === e.pointerId) {
      const dx = x - drag.x, dy = y - drag.y, ms = Math.max(8, e.timeStamp - drag.time)
      pan(w, dx, dy)
      w.cam.vx = w.cam.vx * 0.4 + dx / ms * 600; w.cam.vy = w.cam.vy * 0.4 + dy / ms * 600
      drag.x = x; drag.y = y; drag.time = e.timeStamp
    }
  }
  const release = (e) => {
    w.touches.delete(e.pointerId)
    if (w.touches.size < 2) w.pinch = null
    if (w.drag && w.drag.id === e.pointerId) { if (e.timeStamp - w.drag.time > 90) w.cam.vx = w.cam.vy = 0; w.drag = null }
    w.hold = false
    if (e.pointerType !== 'mouse') leave()
  }
  const onOut = (e) => { if (!e.relatedTarget) { leave(); if (!w.drag) w.mouse.known = false } }   // pointer left the window
  const onBlur = () => { leave(); w.held.z = w.held.x = null; w.drag = w.pinch = null; w.touches.clear() }

  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.(INTERACTIVE) || !w.ready) return
    const key = e.key.toLowerCase()
    if (key !== 'z' && key !== 'x') return
    e.preventDefault()
    if (e.repeat || w.held[key] !== null) return
    w.held[key] = 0
    nudge(w, (key === 'z' ? 1 : -1) * Math.log(ZOOM_STEP), 9, key === 'x')
  }
  const onKeyUp = (e) => { const key = e.key.toLowerCase(); if (key === 'z' || key === 'x') w.held[key] = null }

  // trackpad: pinch zooms, two fingers slide the view — but plain scrolling stays the page's until you zoom in
  const onWheel = (e) => {
    if (!w.ready) return
    const [x, y] = local(e)
    if (e.ctrlKey && (inField(x, y) || zoomed())) { e.preventDefault(); w.mouse.x = x; w.mouse.y = y; w.mouse.known = true; nudge(w, clamp(-e.deltaY * 0.012, -0.5, 0.5), 20, false) }
    else if (zoomed()) { e.preventDefault(); w.cam.vx = w.cam.vy = 0; pan(w, -e.deltaX, -e.deltaY) }
  }

  const on = [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', release], ['pointercancel', release], ['mouseout', onOut], ['blur', onBlur], ['keydown', onKey], ['keyup', onKeyUp]]
  on.forEach(([t, f]) => window.addEventListener(t, f))
  window.addEventListener('wheel', onWheel, { passive: false })
  return () => { on.forEach(([t, f]) => window.removeEventListener(t, f)); window.removeEventListener('wheel', onWheel) }
}
