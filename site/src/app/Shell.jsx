import { useEffect, useLayoutEffect } from 'react'
import { useHoverEntryTone } from '../hooks/useHoverEntryTone'
import { writings } from '../lib/writings'
import { hasUnifiedChrome } from './chrome'
import { routeTitle, SITE } from './routes'
import SiteHeader from './SiteHeader'

const titleFor = (route) => {
  if (route.name !== 'writing') return routeTitle(route)
  const piece = writings.find((w) => w.local && w.slug === route.params.slug)
  return piece ? `${piece.title} — ${SITE}` : `Writing — ${SITE}`
}

/* The frame every page lives in: skip link, header, content. */
export default function Shell({ route, children }) {
  const onHome = route.name === 'home'
  const onReadings = route.name === 'readings'
  const onWritings = route.name === 'writings'
  const onWrite = route.name === 'write'
  const onPiece = route.name === 'writing'
  const unified = hasUnifiedChrome(route)
  useHoverEntryTone(onReadings || onWritings)

  useEffect(() => { document.title = titleFor(route) }, [route.key])
  /* Route chrome must land before paint. A post-paint class swap restyles the writings list and reads as a refresh. */
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('is-unified', unified)
    root.classList.toggle('is-route-home', onHome)
    root.classList.toggle('is-route-readings', onReadings)
    root.classList.toggle('is-route-writings', onWritings)
    root.classList.toggle('is-route-write', onWrite)
    root.classList.toggle('is-route-writing', onPiece)
    document.body.classList.toggle('essay', onWrite || onPiece)
  }, [unified, onHome, onReadings, onWritings, onWrite, onPiece])
  useLayoutEffect(() => () => {
    document.documentElement.classList.remove('is-unified', 'is-route-home', 'is-route-readings', 'is-route-writings', 'is-route-write', 'is-route-writing')
    document.body.classList.remove('essay')
  }, [])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <SiteHeader route={route} />
      <main id="main" tabIndex={-1}>{children}</main>
    </>
  )
}