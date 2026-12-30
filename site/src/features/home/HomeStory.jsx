import { homeStory } from '../../data/homeStory'
import StoryParagraph from './StoryParagraph'

/* Long-form home copy under the portrait — spacing follows zinfo (line gaps, breaks, contact block). */
export default function HomeStory() {
  return (
    <div className="home-story">
      {homeStory.map((block, i) => (
        <StoryParagraph key={i} segments={block.segments} gap={block.gap} />
      ))}
    </div>
  )
}