import Arrow from '../../ui/Arrow'
import Thumb from '../../ui/Thumb'
import { splitLast } from '../../lib/text'
import PieceLink from './PieceLink'
import WritingMeta from './WritingMeta'

/* One writing as a typographic row. The title leads; the image, when there is one, is a small companion on the right.
   Used by both the homepage list and the archive (`large`), so the two stay visibly the same family. */
export default function WritingItem({ writing, large = false }) {
  const [head, tail] = splitLast(writing.title)

  return (
    <PieceLink className={`wr-item${large ? ' is-large' : ''}`} writing={writing} aria-label={`${writing.title}, ${writing.date}`}>
      <span className="wr-item-copy">
        <WritingMeta writing={writing} short={large} />
        <span className={`wr-title ${large ? 't-title' : 't-title-s'}`}>{head}<span className="nw">{tail}<Arrow kind={writing.local ? 'right' : 'out'} /></span></span>
        {writing.blurb && <span className="t-small wr-blurb">{writing.blurb}</span>}
      </span>
      {writing.thumb && <Thumb src={writing.thumb} ratio="4 / 5" className="wr-item-img" />}
    </PieceLink>
  )
}
