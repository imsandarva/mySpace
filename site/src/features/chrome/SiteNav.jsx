import { siteNav } from '../../data/siteNav'
import HomeLink from '../home/HomeLink'

/* Lowercase site rail — shared across home, readings, and writings. */
export default function SiteNav({ route }) {
  return (
    <nav className="site-rail" aria-label="Site">
      {siteNav.map((item) => (
        <HomeLink
          key={item.id}
          className="home-link site-rail-link"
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