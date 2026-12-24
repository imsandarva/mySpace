import WritingFeed from './WritingFeed'
import WritingsPageHead from './WritingsPageHead'

/* Every writing, one feed — same chrome and rhythm as home and readings. */
export default function WritingsPage() {
  return (
    <>
      <WritingsPageHead />
      <div className="wr-page">
        <WritingFeed />
      </div>
    </>
  )
}