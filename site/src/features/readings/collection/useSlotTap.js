import { useRef } from 'react'

const TAP_SLOP = 12 /* px — a lift after a scroll should not open the book */

/* Touch opens on pointerup (iOS often skips click). Mouse and keyboard still use click, without double-opening. */
export function useSlotTap(onTap) {
  const touch = useRef(null)
  const fromTouch = useRef(false)
  return {
    onPointerDown(e) {
      if (e.pointerType !== 'touch') return
      touch.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    },
    onPointerUp(e) {
      const start = touch.current
      touch.current = null
      if (e.pointerType !== 'touch' || !start || start.id !== e.pointerId) return
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP) return
      fromTouch.current = true
      onTap()
    },
    onPointerCancel() { touch.current = null },
    onClick() {
      if (fromTouch.current) { fromTouch.current = false; return }
      onTap()
    },
  }
}
