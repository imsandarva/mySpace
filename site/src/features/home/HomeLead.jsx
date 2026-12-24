import { home } from '../../data/home'
import HomeLink from './HomeLink'

/* Greeting and one breath of voice — the line under the name, with an optional linked role. */
export default function HomeLead() {
  const { greeting, voice, role } = home
  const link = role.link

  return (
    <header className="home-lead">
      <h1 id="home-greeting" className="home-greeting">{greeting}</h1>
      <p className="home-voice">
        {voice}{' '}
        {role.lead}
        <HomeLink href={link.href} external>{link.label}</HomeLink>
        {role.tail}
      </p>
    </header>
  )
}