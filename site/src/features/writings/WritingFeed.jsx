import { writings } from '../../lib/writings'
import WritingFeedItem from './WritingFeedItem'

/* Newest-first list — no year bands, one calm column. */
export default function WritingFeed() {
  return (
    <ul className="wr-feed" role="list">
      {writings.map((w) => (
        <li key={w.slug}><WritingFeedItem writing={w} /></li>
      ))}
    </ul>
  )
}