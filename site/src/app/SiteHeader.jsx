import HomeNav from '../features/home/HomeNav'
import { books } from '../lib/books'
import { writings } from '../lib/writings'

const WORDMARK = 'Sandarva'

const NAV = [
  { name: 'writings', href: '#/writings', label: 'Writings', count: writings.length },
  { name: 'readings', href: '#/readings', label: 'Readings', count: books.length },
]

/* Home: a single lowercase rail. Archives: wordmark and pinned section nav. */
export default function SiteHeader({ route }) {
  const onHome = route.name === 'home'
  const pinned = !onHome

  if (onHome) {
    return (
      <header className="site-header is-home-chrome">
        <div className="wrap site-header-row">
          <HomeNav route={route} />
        </div>
      </header>
    )
  }

  return (
    <header className={`site-header${pinned ? ' is-pinned' : ''}`}>
      <div className="wrap site-header-row">
        <a className="wordmark" href="#/" aria-label={`${WORDMARK}, home`}>{WORDMARK}</a>
        <nav className="site-nav" aria-label="Sections">
          {NAV.map((item) => (
            <a key={item.name} href={item.href} aria-current={route.section === item.name ? 'page' : undefined}>
              {item.label}<sup>{item.count}</sup>
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
