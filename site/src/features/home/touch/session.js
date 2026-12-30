import { home } from '../../../data/home'
import handsUrl from './hands.bin?url'
import portraitUrl from './portrait.bin?url'

/* One touch-journey per page load, living outside React so route changes never rebuild it.
   The homepage attaches its stage when it mounts and detaches on unmount; the engine pauses and keeps its state. */
let session = null, target = null   // target: { stage, onUi } of the homepage currently on screen

function makeCanvas() {
  const canvas = document.createElement('canvas')
  canvas.className = 'home-touch-canvas'
  canvas.hidden = true
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', home.touchLabel)
  document.body.appendChild(canvas)
  return canvas
}

/* Create canvas + engine (engine code is lazy-loaded). Anything that attached meanwhile is attached once it is ready. */
function boot() {
  const s = { canvas: makeCanvas(), engine: null, dead: false }
  import('./createTouch')
    .then(({ createTouch }) => createTouch(s.canvas, { hands: handsUrl, portrait: portraitUrl }, { onRestore: restart }))
    .then((engine) => {
      if (s.dead || !engine) { engine?.destroy(); if (!engine) s.canvas.remove(); return }
      s.engine = engine
      if (target) engine.attach(target.stage, target.onUi)
    })
    .catch(() => s.canvas.remove())
  return s
}

/* A lost GL context is the only reason to rebuild: start a fresh journey on a fresh canvas. */
function restart() {
  if (!session) return
  session.dead = true; session.engine?.destroy(); session.canvas.remove()
  session = boot()
}

/* Called by the homepage; returns the detach function for its cleanup. */
export function attachTouch(stage, onUi) {
  session ??= boot()
  const mine = target = { stage, onUi }
  session.engine?.attach(stage, onUi)
  return () => { if (target === mine) { target = null; session?.engine?.detach() } }
}

export const replayTouch = () => session?.engine?.replay()
