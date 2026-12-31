import { startBookEngine } from './engineStore'

/* Idle unless the visitor is already heading to readings — then start at once so the archive is warm before the click lands. */
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 700 }) : setTimeout(fn, 160))
const cancelIdle = (id) => { if ('cancelIdleCallback' in window) cancelIdleCallback(id); else clearTimeout(id) }
const onReadings = () => /^readings(?:\/|$)/.test(window.location.hash.replace(/^#\/?/, ''))
const isReadingsLink = (e) => e.target.closest?.('a[href="#/readings"]')

export function prefetchReadings() { startBookEngine() }

/* Warm covers after first paint, and the moment a readings link is hovered, focused, or pressed. */
export function watchReadingsPrefetch() {
  let idleId = null
  if (onReadings()) prefetchReadings()
  else idleId = idle(prefetchReadings)
  const intent = (e) => { if (isReadingsLink(e)) prefetchReadings() }
  document.addEventListener('pointerover', intent, { passive: true })
  document.addEventListener('pointerdown', intent, { passive: true })
  document.addEventListener('focusin', intent)
  return () => {
    if (idleId != null) cancelIdle(idleId)
    document.removeEventListener('pointerover', intent)
    document.removeEventListener('pointerdown', intent)
    document.removeEventListener('focusin', intent)
  }
}
