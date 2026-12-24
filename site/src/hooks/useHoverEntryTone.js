import { useEffect } from 'react'
import { bindShelfToneUnlock, playShelfDop, setShelfHovering } from '../lib/shelfTone'

/* Writings rows + readings archive slots (one tick per entry crossed). */
export const HOVER_TONE_ENTRY = '.wr-feed-item, .book-grid > .slot'

function bindHover(selector) {
  let current = null

  const onOver = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    const entry = e.target instanceof Element ? e.target.closest(selector) : null
    if (!entry || entry === current) return
    current = entry
    setShelfHovering(true)
    playShelfDop()
  }

  const onOut = (e) => {
    if (!current) return
    const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest(selector) : null
    if (next === current || current.contains(e.relatedTarget)) return
    current = null
    setShelfHovering(false)
  }

  document.addEventListener('mouseover', onOver)
  document.addEventListener('mouseout', onOut)
  return () => {
    document.removeEventListener('mouseover', onOver)
    document.removeEventListener('mouseout', onOut)
    setShelfHovering(false)
  }
}

/* Unlock audio on first gesture; tick when the pointer enters a new list entry. */
export function useHoverEntryTone(active) {
  useEffect(() => {
    if (!active) return undefined
    bindShelfToneUnlock()
    return bindHover(HOVER_TONE_ENTRY)
  }, [active])
}