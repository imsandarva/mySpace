import HomeLead from './HomeLead'
import HomePortrait from './HomePortrait'
import HomeVoiceBelow from './HomeVoiceBelow'
import HomeStory from './HomeStory'
import TouchStage from './touch/TouchStage'
import { useIntro } from './useIntro'

/* The home screen. The stipple stage comes first in reading order: on phones it is the poster above the name;
   on desktop it is a fixed field beside the column, so its place in the source does not matter there. */
export default function Hero() {
  const intro = useIntro()
  return (
    <div className="home-stage">
      <section className={`home-hero wrap${intro ? ' is-intro' : ''}`} aria-labelledby="home-greeting">
        <TouchStage />
        <HomeLead />
        <HomePortrait />
        <HomeVoiceBelow />
        <HomeStory />
      </section>
    </div>
  )
}
