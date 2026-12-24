import { books } from '../../../lib/books'
import { archiveHover } from './archiveHover'
import BookArchiveCaption from './BookArchiveCaption'
import BookSlot from './BookSlot'

/* Every book, compact. Covers are painted ahead of the visit and every slot stays mounted, so the grid does not fill in after the page opens. */
export default function ArchiveGrid({ inert }) {
  return (
    <ul
      className="book-grid"
      role="list"
      inert={inert ? '' : undefined}
      onPointerLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) archiveHover.clear() }}
    >
      {books.map((b) => <BookSlot key={b.slug} book={b} tier="sm" persist reveal={false} caption={<BookArchiveCaption book={b} />} />)}
    </ul>
  )
}
