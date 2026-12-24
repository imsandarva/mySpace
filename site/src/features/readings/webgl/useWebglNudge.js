import { useEffect, useState } from 'react'
import { useBookEngine } from '../view/engineStore'

/* #/readings only: nudge when 3D is unavailable — on page entry, not only when a book is focused. Resets on each visit. */
export function useWebglNudge() {
  const { status } = useBookEngine()
  const [dismissed, setDismissed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  const shouldOffer = status === 'unsupported' && !dismissed

  useEffect(() => {
    if (!shouldOffer) return
    setMounted(true)
    let inner = 0
    const outer = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setVisible(true)) })
    return () => { cancelAnimationFrame(outer); cancelAnimationFrame(inner) }
  }, [shouldOffer])

  const dismiss = () => {
    setVisible(false)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setMounted(false); setDismissed(true) }
  }

  const onTransitionEnd = (e) => {
    if (e.propertyName !== 'transform' || visible) return
    setMounted(false)
    setDismissed(true)
  }

  return { mounted, visible, dismiss, onTransitionEnd }
}