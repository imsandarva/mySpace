import HomeLead from './HomeLead'
import HomePortrait from './HomePortrait'
import HomeVoiceBelow from './HomeVoiceBelow'
import HomeStory from './HomeStory'
import TouchStage from './touch/TouchStage'
import { useIntro } from './useIntro'

/* The home screen — voice, portrait, the stipple hands, then the story stack. */
export default function Hero() {
  const intro = useIntro()
  return (
    <div className="home-stage">
      <section className={`home-hero wrap${intro ? ' is-intro' : ''}`} aria-labelledby="home-greeting">
        <HomeLead />
        <HomePortrait />
        <HomeVoiceBelow />
        <TouchStage />
        <HomeStory />
      </section>
    </div>
  )
}