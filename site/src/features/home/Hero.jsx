import HomeLead from './HomeLead'
import HomePortrait from './HomePortrait'
import HomeStory from './HomeStory'
import SandarvaIntro from './SandarvaIntro'
import { useIntro } from './useIntro'

/* The home screen — voice, portrait, then the story stack. */
export default function Hero() {
  const intro = useIntro()
  return (
    <>
      <SandarvaIntro />
      <section className={`home-hero wrap${intro ? ' is-intro' : ''}`} aria-labelledby="home-greeting">
        <HomeLead />
        <HomePortrait />
        <HomeStory />
      </section>
    </>
  )
}