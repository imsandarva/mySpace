import { homeStory } from '../../data/homeStory'
import StoryParagraph from './StoryParagraph'

/* Long-form home copy under the portrait — farza-style paragraph stack. */
export default function HomeStory() {
  return (
    <div className="home-story">
      {homeStory.map((segments, i) => (
        <StoryParagraph key={i} segments={segments} />
      ))}
    </div>
  )
}