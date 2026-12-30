import { inRect, portraitField } from './layout'

const INTERACTIVE = 'a,button,input,textarea,select,[contenteditable]'

/* Pointer for scatter (hands + portrait) and press-and-hold on the hands. Listeners sit on the window because the canvas is click-through. */
export function attachInput(w) {
  const { canvas } = w
  const local = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  const inField = (x, y) => inRect(w.dest, x, y) || inRect(portraitField(w), x, y)
  const mine = (e, x, y) => !e.target.closest?.(INTERACTIVE) && (inField(x, y) || w.immersive)

  const move = (e) => {
    const [x, y] = local(e), { ptr, hand } = w
    if (!ptr.on) { ptr.lx = x; ptr.ly = y; ptr.vx = ptr.vy = 0 }
    ptr.on = true; ptr.x = x; ptr.y = y
    hand.x = x; hand.y = y; if (hand.px < -999) { hand.px = x; hand.py = y }
  }
  const leave = () => { w.ptr.on = false; w.hold = false; const h = w.hand; h.x = h.y = h.px = h.py = -1e4 }

  const onDown = (e) => {
    const [x, y] = local(e)
    if (!mine(e, x, y)) return
    move(e)
    if (w.journey === null) { if (!inRect(w.dest, x, y)) return; w.hold = true; w.auto = false }
  }
  const onMove = (e) => { if (w.ptr.on || mine(e, ...local(e))) move(e) }
  const release = (e) => { w.hold = false; if (e.pointerType !== 'mouse') leave() }
  const onOut = (e) => { if (!e.relatedTarget) leave() }
  const onBlur = () => leave()

  const on = [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', release], ['pointercancel', release], ['mouseout', onOut], ['blur', onBlur]]
  on.forEach(([t, f]) => window.addEventListener(t, f))
  return () => on.forEach(([t, f]) => window.removeEventListener(t, f))
}