import { useEffect, useState } from 'react'
import { useFocus } from '../focus/focusStore'
import { useBookEngine } from '../view/engineStore'

/* Readings archive only: show the nudge while a book is focused and 3D is unavailable. Resets each time the shelf closes. */
export function useWebglNudge() {
  const focus = useFocus()
  const { status } = useBookEngine()
  const [dismissed, setDismissed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (!focus.slug) { setDismissed(false); setVisible(false); setMounted(false) }
  }, [focus.slug])

  const shouldOffer = status === 'unsupported' && !!focus.slug && !dismissed && !focus.closing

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