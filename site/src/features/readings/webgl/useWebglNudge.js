import { useEffect, useRef, useState } from 'react'
import { useBookEngine } from '../view/engineStore'
import { WGL_SHEET_MS } from './webglNudgeMotion'

/* #/readings: show when 3D is unavailable; hide only after Okay and the exit animation finishes. */
export function useWebglNudge() {
  const { status } = useBookEngine()
  const [dismissed, setDismissed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)
  const closeTimer = useRef(0)
  const isClosing = useRef(false)

  const shouldOffer = status === 'unsupported' && !dismissed

  useEffect(() => {
    if (!shouldOffer) return
    setMounted(true)
    const id = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(id)
  }, [shouldOffer])

  useEffect(() => {
    document.documentElement.classList.toggle('wgl-sheet-open', mounted)
    return () => document.documentElement.classList.remove('wgl-sheet-open')
  }, [mounted])

  const settleClose = () => {
    if (!isClosing.current) return
    isClosing.current = false
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = 0 }
    setMounted(false)
    setDismissed(true)
  }

  const dismiss = () => {
    isClosing.current = true
    setVisible(false)
    closeTimer.current = window.setTimeout(settleClose, WGL_SHEET_MS + 50)
  }

  const onTransitionEnd = (e) => {
    if (visible || e.currentTarget !== e.target || e.propertyName !== 'transform') return
    settleClose()
  }

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current) }, [])

  return { mounted, visible, dismiss, onTransitionEnd }
}