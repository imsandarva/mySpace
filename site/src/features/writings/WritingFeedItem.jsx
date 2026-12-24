import Thumb from '../../ui/Thumb'
import { pieceLink } from '../../lib/links'
import WritingFeedDate from './WritingFeedDate'

/* One writing in the farza-style feed — square thumb, title, long date. */
export default function WritingFeedItem({ writing }) {
  return (
    <a className="wr-feed-item" {...pieceLink(writing)} aria-label={`${writing.title}, ${writing.date}`}>
      {writing.thumb
        ? <Thumb src={writing.thumb} ratio="1" className="wr-feed-thumb" />
        : <span className="wr-feed-thumb wr-feed-thumb--empty" aria-hidden />}
      <span className="wr-feed-copy">
        <span className="wr-feed-title">{writing.title}</span>
        <WritingFeedDate writing={writing} />
      </span>
    </a>
  )
}