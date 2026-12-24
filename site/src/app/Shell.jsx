import { useEffect } from 'react'
import { hasUnifiedChrome } from './chrome'
import { routeTitle } from './routes'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'

/* The frame every page lives in: skip link, header, content, footer. */
export default function Shell({ route, children }) {
  const onHome = route.name === 'home'
  const onReadings = route.name === 'readings'
  const unified = hasUnifiedChrome(route)

  useEffect(() => { document.title = routeTitle(route) }, [route.key])
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('is-unified', unified)
    root.classList.toggle('is-route-home', onHome)
    root.classList.toggle('is-route-readings', onReadings)
    return () => {
      root.classList.remove('is-unified', 'is-route-home', 'is-route-readings')
    }
  }, [unified, onHome, onReadings])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <SiteHeader route={route} />
      <main id="main" tabIndex={-1}>{children}</main>
      {!onHome && <SiteFooter />}
    </>
  )
}