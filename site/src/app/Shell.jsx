import { useEffect } from 'react'
import { routeTitle } from './routes'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'

/* The frame every page lives in: skip link, header, content, footer. */
export default function Shell({ route, children }) {
  const onHome = route.name === 'home'

  useEffect(() => { document.title = routeTitle(route) }, [route.key])
  useEffect(() => {
    document.documentElement.classList.toggle('is-home', onHome)
    return () => document.documentElement.classList.remove('is-home')
  }, [onHome])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <SiteHeader route={route} />
      <main id="main" tabIndex={-1}>{children}</main>
      {!onHome && <SiteFooter />}
    </>
  )
}
