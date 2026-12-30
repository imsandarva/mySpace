import { home } from '../../data/home'

/* Greeting and one intro line above the portrait. */
export default function HomeLead() {
  const { greeting, voiceAbove } = home

  return (
    <header className="home-lead">
      <h1 id="home-greeting" className="home-greeting">{greeting}</h1>
      {voiceAbove.map((line, i) => (
        <p key={i} className="home-voice">{line}</p>
      ))}
    </header>
  )
}