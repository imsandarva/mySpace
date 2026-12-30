import Thumb from '../../ui/Thumb'
import PieceLink from './PieceLink'
import WritingFeedDate from './WritingFeedDate'

/* One writing in the farza-style feed — square thumb, title, long date. */
export default function WritingFeedItem({ writing }) {
  return (
    <PieceLink className="wr-feed-item" writing={writing} aria-label={`${writing.title}, ${writing.date}`}>
      {writing.thumb ? <Thumb src={writing.thumb} ratio="1" className="wr-feed-thumb" /> : null}
      <span className="wr-feed-copy">
        <span className="wr-feed-title">{writing.title}</span>
        <WritingFeedDate writing={writing} />
      </span>
    </PieceLink>
  )
}