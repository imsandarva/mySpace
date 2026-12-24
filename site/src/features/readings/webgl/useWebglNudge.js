import { useEffect, useState } from 'react'
import { useBookEngine } from '../view/engineStore'

const EXIT_MS = 280

/* #/readings: show when 3D is unavailable; hide only after Okay and the exit animation finishes. */
export function useWebglNudge() {
  const { status } = useBookEngine()
  const [dismissed, setDismissed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  const shouldOffer = status === 'unsupported' && !dismissed

  useEffect(() => {
    if (!shouldOffer) return
    setMounted(true)
    const id = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(id)
  }, [shouldOffer])

  useEffect(() => {
    document.documentElement.classList.toggle('wgl-sheet-open', mounted && visible)
    return () => document.documentElement.classList.remove('wgl-sheet-open')
  }, [mounted, visible])

  const dismiss = () => {
    setVisible(false)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => { setMounted(false); setDismissed(true) }, EXIT_MS)
  }

  const onTransitionEnd = (e) => {
    if (visible || e.currentTarget !== e.target || e.propertyName !== 'transform') return
    setMounted(false)
    setDismissed(true)
  }

  return { mounted, visible, dismiss, onTransitionEnd }
}