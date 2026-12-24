import SiteNav from '../features/chrome/SiteNav'

/* One lowercase rail on every page — the same doorways as home. */
export default function SiteHeader({ route }) {
  return (
    <header className="site-header">
      <div className="wrap site-header-row">
        <SiteNav route={route} />
      </div>
    </header>
  )
}