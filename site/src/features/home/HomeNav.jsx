import { home } from '../../data/home'
import HomeLink from './HomeLink'

/* Farza-style section rail for the front page only. */
export default function HomeNav({ route }) {
  return (
    <nav className="home-nav" aria-label="Site">
      {home.nav.map((item) => (
        <HomeLink
          key={item.id}
          className="home-nav-link"
          href={item.href}
          external={item.external}
          {...(item.external ? {} : { 'aria-current': route.section === item.section ? 'page' : undefined })}
        >
          {item.label}
        </HomeLink>
      ))}
    </nav>
  )
}