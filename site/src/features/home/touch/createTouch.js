import { createHandsGl, drawHands } from './handsGl'
import { createHandDots, seedHandDots, updateHands } from './handDots'
import { createGl, fitCanvas, makeQuad } from './glKit'
import { attachInput } from './input'
import { setTouchOverlay } from './chromeFlag'
import { isContained, isPoster, layout, parkCanvas, placeInStage, placeOverlay } from './layout'
import { clamp } from './mathx'
import { decodeHands } from './decodeHands'
import { createPortraitGl, drawPortrait, resetOffsets, uploadOffsets } from './portraitGl'
import { decodePortrait } from './portraitData'
import { storyTimes } from './settings'
import { createSimulation } from './simulate'
import { hintOn, stage } from './story'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const idle = (fn) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 1500 }) : window.setTimeout(fn, 200))

const storySettled = (w) => w.journey !== null && stage(w).tau > w.story.END_AT

/* Overlay canvas: dest is in viewport space. Contained canvas: ask the canvas box, which moves with the page. */
function offstage(w, d) {
  if (isContained(w.canvas)) {
    const b = w.canvas.getBoundingClientRect()
    return b.bottom < 0 || b.top > (window.innerHeight || w.vh)
  }
  return d.y + d.h < 0 || d.y > w.vh
}

/* A fresh run of the story: dots scatter across the canvas, hands not yet reaching. */
function startStory(w) {
  const quick = w.still
  Object.assign(w, { T: quick ? 20 : 0, reach: 0, rv: 0, armed: true, auto: !quick, journey: null, ready: false, waves: [], hold: false })
  seedHandDots(w.hd, w.vw, w.vh, w.instantScatter)
  if (w.portrait) resetOffsets(w.gl, w.portrait)
  w.dirty = true
}

/* The piece itself: one long-lived engine that owns the canvas and the story clock.
   It is *attached* to the homepage stage while the page is on screen and *detached* (fully paused, state kept)
   when the visitor leaves, so coming back resumes exactly where they left — or shows the finished portrait. */
export async function createTouch(canvas, urls, { onRestore } = {}) {
  const hands = decodeHands(urls.handsBuffer ?? await fetch(urls.hands).then((r) => r.arrayBuffer()))
  const gl = createGl(canvas)
  if (!gl) return null

  const quad = makeQuad(gl), hd = createHandDots(hands), hg = createHandsGl(gl, quad, hd.buf)
  const still = reducedMotion()
  const w = {
    canvas, stage: null, gl, hands, hd, still, story: storyTimes(still), portrait: null, quad, started: false,
    vw: 1, vh: 1, dpr: 1, dest: null, immersive: false,
    ptr: { on: false, x: 0, y: 0, lx: 0, ly: 0, vx: 0, vy: 0 }, hand: { x: -1e4, y: -1e4, px: -1e4, py: -1e4 },
    dirty: true,
  }
  const sim = createSimulation()
  let alive = true, raf = 0, last = 0, ui = null, onUi = null, live = null   // `live` holds what exists only while attached

  /* The portrait is the heavy half (750 KB, 73k dots) — fetched and built while the hands are still arriving. */
  idle(() => fetch(urls.portrait).then((r) => r.arrayBuffer()).then((b) => {
    if (!alive) return
    w.portrait = createPortraitGl(gl, quad, decodePortrait(b), still)
    w.dirty = true
  }).catch(() => {}))

  const resize = () => {
    const next = fitCanvas(canvas, gl), changed = next.resized || next.vw !== w.vw || next.vh !== w.vh || next.dpr !== w.dpr
    Object.assign(w, { vw: next.vw, vh: next.vh, dpr: next.dpr })
    layout(w)
    if (changed && w.portrait) resetOffsets(gl, w.portrait)   // cursor offsets are in canvas px — only wipe them when the buffer actually changed
    w.dirty = true
  }
  const relayout = () => { layout(w); w.dirty = true }
  const publishOverlay = () => setTouchOverlay(!canvas.hidden && !isContained(canvas))

  /* Phone overlay while the story plays; once it settles, pin the canvas into the poster. Desktop stays overlay. */
  const syncContain = () => {
    if (!w.stage) { publishOverlay(); return }
    const want = isPoster(w.stage) && storySettled(w)
    if (want === isContained(canvas)) {
      if (want && !canvas.parentNode?.classList.contains('home-touch-art')) { placeInStage(canvas, w.stage); resize() }
      publishOverlay(); return
    }
    if (want) placeInStage(canvas, w.stage)
    else placeOverlay(canvas)
    resize()
    publishOverlay()
  }

  const lost = (e) => e.preventDefault()
  const restored = () => onRestore?.()
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)

  /* Tell React only when the hint line or the full-screen mode actually changes. */
  const publish = () => {
    w.immersive = false
    const next = { on: hintOn(w), immersive: w.immersive }
    canvas.classList.toggle('is-immersive', w.immersive)
    if (!ui || next.on !== ui.on || next.immersive !== ui.immersive) { ui = next; onUi?.(next) }
  }

  const frame = (now) => {
    raf = requestAnimationFrame(frame)
    const d0 = w.dest
    if (document.hidden || w.vw < 2 || w.vh < 2 || !d0 || d0.w < 2 || d0.h < 2) { last = now; return }   // hidden tab: the story clock stands still
    const dt = clamp((now - last) / 1000, 0, 0.033); last = now
    w.T += dt
    if (w.stage) syncContain()
    if (isPoster(w.stage) && !isContained(canvas)) relayout()   // overlay must chase the poster; contained canvas scrolls with it
    const d = w.dest
    let S = stage(w)
    const count = updateHands(w, S, dt)
    S = stage(w)
    w.ready = w.journey !== null && S.tau > w.story.FORMED
    const pushed = w.ready && dt > 0 && sim(w, dt)
    if (pushed) uploadOffsets(gl, w.portrait)
    publish()
    const settled = storySettled(w)
    if (!(w.dirty || pushed || !settled)) return   // a finished portrait costs nothing until something moves
    if (settled && offstage(w, d)) return   // keep the last frame; paint again as soon as it re-enters
    w.dirty = false
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (count) drawHands(gl, hg, w, count)
    if (w.journey !== null && w.portrait && (w.still || S.disc > 0.05)) drawPortrait(gl, w.portrait, w, S)
    gl.bindVertexArray(null)
  }

  /* Show the canvas over a (new) stage and run. The story starts on the very first attach only. */
  function attach(stageEl, onUiCb) {
    detach()
    w.stage = stageEl; onUi = onUiCb; ui = null
    placeOverlay(canvas)
    canvas.hidden = false
    resize()
    if (!w.started) { w.started = true; startStory(w) }
    syncContain(); publishOverlay()
    const ro = new ResizeObserver(() => { syncContain(); resize() }); ro.observe(canvas)
    const so = new ResizeObserver(relayout); so.observe(stageEl)
    const onScroll = () => { if (!isContained(canvas)) relayout() }
    const onResize = () => { syncContain(); resize() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    const off = attachInput(w)
    live = () => { ro.disconnect(); so.disconnect(); off(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize) }
    last = performance.now(); w.dirty = true
    raf = requestAnimationFrame(frame)
  }

  /* Pause completely: no frames, no listeners, canvas hidden — nothing is reset. */
  function detach() {
    if (!live) return
    cancelAnimationFrame(raf); live(); live = null
    w.hold = false; Object.assign(w.hand, { x: -1e4, y: -1e4, px: -1e4, py: -1e4 }); w.ptr.on = false
    canvas.hidden = true; parkCanvas(canvas); setTouchOverlay(false); onUi = null
  }

  return {
    attach, detach,
    replay() { placeOverlay(canvas); resize(); startStory(w); layout(w); publishOverlay() },
    destroy() {
      alive = false; detach()
      canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', restored)
    },
  }
}
