import { home } from '../../data/home'

/* Voice lines that sit between the portrait and the long story. */
export default function HomeVoiceBelow() {
  return (
    <div className="home-voice-below">
      {home.voiceBelow.map((line, i) => (
        <p key={i} className="home-voice">{line}</p>
      ))}
    </div>
  )
}