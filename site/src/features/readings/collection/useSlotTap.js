import { useRef } from 'react'

/* Real iOS devices often never deliver `click` on shelf buttons under a fixed WebGL canvas; touch `pointerup` opens without double-firing mouse clicks. */
export function useSlotTap(onTap) {
  const fromTouch = useRef(false)
  return {
    onPointerUp(e) {
      if (e.pointerType !== 'touch' || e.button !== 0) return
      fromTouch.current = true
      onTap()
    },
    onClick() {
      if (fromTouch.current) { fromTouch.current = false; return }
      onTap()
    },
  }
}