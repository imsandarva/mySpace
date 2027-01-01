import WritingFeed from './WritingFeed'
import WritingsPageHead from './WritingsPageHead'
import { useWritingsIntro } from './useWritingsIntro'

/* Every writing, one feed — same chrome and rhythm as home and readings.
   `live` is false while a piece is open so the kept list does not join the view transition. */
export default function WritingsPage({ live = true }) {
  const intro = useWritingsIntro()
  return (
    <div className={intro ? 'wr-stage is-wr-intro' : 'wr-stage'}>
      <WritingsPageHead live={live} />
      <div className="wr-page">
        <WritingFeed />
      </div>
    </div>
  )
}
