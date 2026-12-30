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
import { hintOn, stage } from './story'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const idle = (fn) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 1500 }) : window.setTimeout(fn, 200))

function startStory(w, skipIntro) {
  const quick = w.still || skipIntro
  Object.assign(w, { T: quick ? 20 : 0, reach: 0, rv: 0, armed: true, auto: !quick, journey: null, ready: false, waves: [], hold: false })
  seedHandDots(w.hd, w.vw, w.vh)
  if (w.portrait) resetOffsets(w.gl, w.portrait)
  w.dirty = true
}

export async function createTouch(canvas, urls, { stage: stageEl, onUi, onRestore, playIntro = true } = {}) {
  const hands = decodeHands(await fetch(urls.hands).then((r) => r.arrayBuffer()))
  const gl = createGl(canvas)
  if (!gl || !stageEl) return null

  const quad = makeQuad(gl), hd = createHandDots(hands), hg = createHandsGl(gl, quad, hd.buf)
  const still = reducedMotion()
  const w = {
    canvas, stage: stageEl, gl, hands, hd, still, story: storyTimes(still), portrait: null, quad,
    vw: 1, vh: 1, dpr: 1, dest: null, narrow: false, immersive: false,
    ptr: { on: false, x: 0, y: 0, lx: 0, ly: 0, vx: 0, vy: 0 }, hand: { x: -1e4, y: -1e4, px: -1e4, py: -1e4 },
    dirty: true,
  }
  const sim = createSimulation()
  let alive = true, raf = 0, last = performance.now(), ui = { on: false, immersive: false }

  idle(() => fetch(urls.portrait).then((r) => r.arrayBuffer()).then((b) => {
    if (!alive) return
    w.portrait = createPortraitGl(gl, quad, decodePortrait(b), still)
    w.dirty = true
  }).catch(() => {}))

  const resize = () => { Object.assign(w, fitCanvas(canvas, gl)); layout(w); if (w.portrait) resetOffsets(gl, w.portrait); w.dirty = true }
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

  const publish = () => {
    w.immersive = w.narrow && w.journey !== null
    const next = { on: hintOn(w), immersive: w.immersive }
    if (next.on !== ui.on || next.immersive !== ui.immersive) { ui = next; onUi?.(next) }
  }

  const frame = (now) => {
    if (!alive) return
    raf = requestAnimationFrame(frame)
    const d = w.dest
    if (document.hidden || w.vw < 2 || w.vh < 2 || d.w < 2 || d.h < 2) { last = now; return }
    const dt = clamp((now - last) / 1000, 0, 0.033); last = now
    w.T += dt
    let S = stage(w)
    const count = updateHands(w, S, dt)
    S = stage(w)
    w.ready = w.journey !== null && S.tau > w.story.FORMED
    const pushed = w.ready && dt > 0 && sim(w, dt)
    if (pushed) uploadOffsets(gl, w.portrait)
    publish()
    const settled = w.journey !== null && S.tau > w.story.END_AT
    if (!(w.dirty || pushed || !settled)) return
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
    },
  }
}