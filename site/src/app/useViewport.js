import { useLayoutEffect } from 'react'
import { FLUID_VIEWPORT_META, VIEWPORT_META, isFluid } from '../data/viewport'

/* Swap the <meta viewport> for a fresh element rather than editing it: mobile Safari only reliably re-reads a new tag. */
function setViewportMeta(content) {
  const old = document.head.querySelector('meta[name="viewport"]')
  if (old?.content === content) return
  const next = Object.assign(document.createElement('meta'), { name: 'viewport', content })
  old ? old.replaceWith(next) : document.head.appendChild(next)
}

/* Each route picks its viewport before paint: fluid pages follow the device, the rest keep the desktop canvas.
   `html[data-viewport]` lets CSS enforce the canvas floor only where it applies (styles/viewport.css). */
export function useViewport(route) {
  const fluid = isFluid(route)
  useLayoutEffect(() => {
    setViewportMeta(fluid ? FLUID_VIEWPORT_META : VIEWPORT_META)
    document.documentElement.dataset.viewport = fluid ? 'fluid' : 'canvas'
  }, [fluid])
}
