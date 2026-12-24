import { useEffect } from 'react'
import { useHoverEntryTone } from '../hooks/useHoverEntryTone'
import { hasUnifiedChrome } from './chrome'
import { routeTitle } from './routes'
import SiteHeader from './SiteHeader'

/* The frame every page lives in: skip link, header, content. */
export default function Shell({ route, children }) {
  const onHome = route.name === 'home'
  const onReadings = route.name === 'readings'
  const onWritings = route.name === 'writings'
  const onWrite = route.name === 'write'
  const unified = hasUnifiedChrome(route)
  useHoverEntryTone(onReadings || onWritings)

  useEffect(() => { document.title = routeTitle(route) }, [route.key])
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('is-unified', unified)
    root.classList.toggle('is-route-home', onHome)
    root.classList.toggle('is-route-readings', onReadings)
    root.classList.toggle('is-route-writings', onWritings)
    root.classList.toggle('is-route-write', onWrite)
    document.body.classList.toggle('essay', onWrite)
    return () => {
      root.classList.remove('is-unified', 'is-route-home', 'is-route-readings', 'is-route-writings', 'is-route-write')
      document.body.classList.remove('essay')
    }
  }, [unified, onHome, onReadings, onWritings, onWrite])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <SiteHeader route={route} />
      <main id="main" tabIndex={-1}>{children}</main>
    </>
  )
}