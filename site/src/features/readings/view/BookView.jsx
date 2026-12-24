import { useEffect, useLayoutEffect, useRef } from 'react'
import { claimRig, parkRig, restoreRig } from './rigHost'
import { ARCHIVE_PEER_BLUR } from '../collection/archiveHover'
import { useBookEngine } from './engineStore'

/* First opaque background colour above the element — what the page actually looks like behind the book. */
function pageColor(el) {
  for (let n = el; n; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor
    if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c
  }
  return '#f8f5ef'
}

/* Puts one 3D book into a DOM element: while mounted (and `active`), the shared canvas draws a book into `elRef`'s rectangle.
   Renders nothing itself. Props steer the rig; `onRig` hands the rig up (for dragging); `onReady` fires once it is drawing.
   `from` is the pose to be created in when it should then glide to `rest` (a book picked up from the shelf).
   A new book rises out of the page colour (`reveal`), so it never pops in. `away` hides the book instantly (its focused twin has
   taken over); `faded` fades it out/in (other books while one is open). */
const fadeOf = (faded) => (faded ? 0 : 1)
const peerBlurOf = (softFocus) => (softFocus ? ARCHIVE_PEER_BLUR : 0)

export default function BookView({ elRef, book, tier = 'md', mode = 'rest', rest, from, fill, hover = false, away = false, faded = false, softFocus = false, reveal = true, active = true, onRig, onReady }) {
  const { api } = useBookEngine()
  const rigRef = useRef(null)
  const latest = useRef({})
  latest.current = { rest, from, fill, hover, away, faded, softFocus, reveal, onRig, onReady }

  useLayoutEffect(() => {
    if (!api || !active || !elRef.current) return undefined
    let dead = false
    let remove
    const place = (rig) => {
      if (!rig) return undefined
      if (dead) return rig.dispose()
      const L = latest.current
      rig.el = elRef.current
      rig.setVeilColor(pageColor(elRef.current))
      rig.setHover(L.hover)
      rig.hidden = L.away
      if (L.from) rig.setRest(L.rest)
      rig.setFade(0, true)
      rig.setFade(fadeOf(L.faded), !L.reveal)
      rig.setPeerBlur(peerBlurOf(L.softFocus), !L.reveal)
      rigRef.current = rig
      remove = api.getEngine().add(rig)
      if (mode === 'rest') parkRig(book.slug, rig, elRef.current)
      L.onRig?.(rig)
      L.onReady?.(true)
    }
    /* The open view reuses the shelf book already on the canvas. A second rig never showed up in production, so the stage was empty. */
    if (mode === 'focus') {
      const hosted = claimRig(book.slug, elRef.current, { mode, rest: latest.current.rest })
      if (hosted) {
        rigRef.current = hosted
        latest.current.onRig?.(hosted)
        latest.current.onReady?.(true)
        return () => { restoreRig(book.slug); rigRef.current = null; latest.current.onRig?.(null); latest.current.onReady?.(false) }
      }
    }
    const spec = { book, tier, mode, rest: latest.current.from ?? latest.current.rest, fill: latest.current.fill }
    const cached = api.createBookRigNow?.(spec)
    if (cached) place(cached)
    else api.createBookRig(spec).catch(() => null).then((rig) => { if (dead) return rig?.dispose(); if (rig) place(rig) })
    return () => {
      dead = true
      if (rigRef.current?.el && rigRef.current.el !== elRef.current) { rigRef.current = null; return }
      remove?.()
      rigRef.current?.dispose()
      rigRef.current = null
      latest.current.onRig?.(null)
      latest.current.onReady?.(false)
    }
  }, [api, active, book.slug, tier, mode, elRef])

  useEffect(() => { const r = rigRef.current; if (r && r.el === elRef.current) r.setRest(rest) }, [rest?.yaw, rest?.pitch])
  useEffect(() => { const r = rigRef.current; if (r && r.el === elRef.current) r.setHover(hover) }, [hover])
  useEffect(() => { const r = rigRef.current; if (r && r.el === elRef.current) { r.hidden = away; r.refresh(); r.wake() } }, [away])
  useEffect(() => { const r = rigRef.current; if (r && r.el === elRef.current) r.setFade(fadeOf(faded)) }, [faded])
  useEffect(() => { const r = rigRef.current; if (r && r.el === elRef.current) r.setPeerBlur(peerBlurOf(softFocus)) }, [softFocus])
  return null
}
