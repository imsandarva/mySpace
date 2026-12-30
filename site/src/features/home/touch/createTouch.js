import { updateCamera, clampPan, resetCam, createCam } from './camera'
import { createHandsGl, drawHands } from './handsGl'
import { createHandDots, seedHandDots, updateHands } from './handDots'
import { createGl, fitCanvas, makeQuad } from './glKit'
import { attachInput } from './input'
import { layout } from './layout'
import { clamp } from './mathx'
import { decodeHands } from './decodeHands'
import { createPortraitGl, drawPortrait, resetOffsets, uploadOffsets } from './portraitGl'
import { decodePortrait } from './portraitData'
import { storyTimes } from './settings'
import { createSimulation } from './simulate'
import { hintState, stage } from './story'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const idle = (fn) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 1500 }) : window.setTimeout(fn, 200))

/* A fresh run of the story: dots scatter across the canvas, hands not yet reaching. */
function startStory(w, skipIntro) {
  const quick = w.still || skipIntro
  Object.assign(w, { T: quick ? 20 : 0, reach: 0, rv: 0, armed: true, auto: !quick, journey: null, ready: false, waves: [], hold: false, drag: null, pinch: null })
  resetCam(w.cam); w.held.z = w.held.x = null
  seedHandDots(w.hd, w.vw, w.vh)
  if (w.portrait) resetOffsets(w.gl, w.portrait)
  w.dirty = true
}

/* The piece: hands gather from the whole page, reach, touch — and the touch opens into a portrait.
   Composes the layers; each one lives in its own module. `skipIntro` starts with the hands already formed. */
export async function createTouch(canvas, urls, { stage: stageEl, onUi, onRestore, playIntro = true } = {}) {
  const hands = decodeHands(await fetch(urls.hands).then((r) => r.arrayBuffer()))
  const gl = createGl(canvas)
  if (!gl || !stageEl) return null

  const quad = makeQuad(gl), hd = createHandDots(hands), hg = createHandsGl(gl, quad, hd.buf)
  const still = reducedMotion()
  const w = {
    canvas, stage: stageEl, gl, hands, hd, still, story: storyTimes(still), cam: createCam(), portrait: null, quad,
    vw: 1, vh: 1, dpr: 1, dest: null, narrow: false, coarse: false, immersive: false,
    ptr: { on: false, x: 0, y: 0, lx: 0, ly: 0, vx: 0, vy: 0 }, mouse: { x: 0, y: 0, known: false }, hand: { x: -1e4, y: -1e4, px: -1e4, py: -1e4 },
    held: { z: null, x: null }, touches: new Map(), dirty: true,
  }
  const sim = createSimulation()
  let alive = true, raf = 0, last = performance.now(), ui = { on: false, mode: 'hands', immersive: false }

  /* The portrait is the heavy half (750 KB, 73k dots) — fetched and built while the hands are still arriving. */
  idle(() => fetch(urls.portrait).then((r) => r.arrayBuffer()).then((b) => {
    if (!alive) return
    w.portrait = createPortraitGl(gl, quad, decodePortrait(b), still)
    w.dirty = true
  }).catch(() => {}))

  const resize = () => {
    Object.assign(w, fitCanvas(canvas, gl)); layout(w)
    if (w.portrait) resetOffsets(gl, w.portrait)
    clampPan(w, 1); w.dirty = true
  }
  const relayout = () => { layout(w); w.dirty = true }
  resize(); startStory(w, !playIntro)

  const ro = new ResizeObserver(resize); ro.observe(canvas)
  const so = new ResizeObserver(relayout); so.observe(stageEl)
  window.addEventListener('scroll', relayout, { passive: true })
  const detach = attachInput(w)
  const lost = (e) => e.preventDefault()
  const restored = () => onRestore?.()
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)

  /* Tell React only when the hint line or the full-screen mode actually changes. */
  const publish = (S) => {
    w.immersive = w.narrow && w.journey !== null
    const next = { ...hintState(w, S), immersive: w.immersive }
    if (next.on !== ui.on || next.mode !== ui.mode || next.immersive !== ui.immersive) { ui = next; onUi?.(next) }
    document.body.style.cursor = w.cam.target > 0.02 ? (w.drag ? 'grabbing' : 'grab') : ''
  }

  const frame = (now) => {
    if (!alive) return
    raf = requestAnimationFrame(frame)
    const d = w.dest
    if (document.hidden || w.vw < 2 || w.vh < 2 || d.w < 2 || d.h < 2) { last = now; return }
    const dt = clamp((now - last) / 1000, 0, 0.033); last = now
    w.T += dt
    const moved = dt > 0 && updateCamera(w, dt)
    let S = stage(w)
    const count = updateHands(w, S, dt)
    S = stage(w)
    w.ready = w.journey !== null && S.tau > w.story.FORMED
    const pushed = w.ready && dt > 0 && sim(w, dt)
    if (pushed) uploadOffsets(gl, w.portrait)
    publish(S)
    const settled = w.journey !== null && S.tau > w.story.END_AT
    if (!(w.dirty || moved || pushed || !settled)) return
    w.dirty = false
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (count) drawHands(gl, hg, w, count)
    if (w.journey !== null && w.portrait && (w.still || S.disc > 0.05)) drawPortrait(gl, w.portrait, w, S)
    gl.bindVertexArray(null)
  }
  raf = requestAnimationFrame(frame)

  return {
    replay() { startStory(w, false); layout(w) },
    destroy() {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect(); so.disconnect(); detach()
      window.removeEventListener('scroll', relayout)
      canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', restored)
      document.body.style.cursor = ''
    },
  }
}
