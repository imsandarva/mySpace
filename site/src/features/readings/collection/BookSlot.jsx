import { useRef, useState } from 'react'
import { useShelfPresence } from '../../../hooks/useShelfPresence'
import { slotFill } from '../book/fit'
import BookFlat from '../book/BookFlat'
import { focusStore, useFocus } from '../focus/focusStore'
import { useBookEngine } from '../view/engineStore'
import BookView from '../view/BookView'
import ArchiveCurrentlyMark from './ArchiveCurrentlyMark'
import { archiveHover, useArchiveHover } from './archiveHover'

/* Resting pose when a layout doesn't prescribe one: the book's own turn, a slight look down at its top edge. */
export const restOf = (book) => ({ yaw: (book.shape.ry * Math.PI) / 180, pitch: 0.17 })

/* One book wherever it sits — homepage shelf or archive grid. A real button (focus ring, keyboard,
   screen readers all come free) around the box the 3D book is drawn into. Hover/focus lifts it; click opens it in the focused view. */
export default function BookSlot({ as: Tag = 'li', book, rest = restOf(book), tier = 'md', style, className = '', caption, note, persist = false, reveal = true }) {
  const slotRef = useRef(null)
  const boxRef = useRef(null)
  const btnRef = useRef(null)
  const focus = useFocus()
  const archivePeer = useArchiveHover()
  const near = useShelfPresence(slotRef)
  const isArchive = !!caption
  const [hover, setHover] = useState(false)
  const flat = useBookEngine().status === 'unsupported'
  const [live, setLive] = useState(false)
  const open = focus.slug === book.slug
  const others = !!focus.slug && !open && !focus.closing
  const returning = open && focus.closing
  /* Shelf copy hidden for the whole trip (including flight home); neighbours dissolve on canvas but stay built. */
  const away = open && focus.ready
  const fill = slotFill(book)

  const pick = () => focusStore.open(book.slug, btnRef.current, rest)
  const mouseOnly = (on) => (e) => e.pointerType === 'mouse' && setHover(on)
  const softFocus = isArchive && archivePeer && archivePeer !== book.slug && !focus.slug
  const markArchive = () => { if (isArchive && !focus.slug) archiveHover.set(book.slug) }
  const releaseArchive = (e) => {
    if (!isArchive || focus.slug) return
    if (e.relatedTarget?.closest?.('.book-grid')) return
    archiveHover.clear()
  }

  return (
    <Tag ref={slotRef} className={`slot ${className}${others ? ' is-others' : ''}${open ? ' is-open' : ''}${returning ? ' is-returning' : ''}${flat || live ? ' is-ready' : ''}`} style={style}>
      <button
        ref={btnRef}
        type="button"
        className="slot-btn"
        aria-label={`${book.title}, ${book.author}${book.current ? '. Currently reading' : ''}. Open`}
        onClick={pick}
        onPointerEnter={(e) => { mouseOnly(true)(e); if (e.pointerType === 'mouse') markArchive() }}
        onPointerLeave={(e) => { mouseOnly(false)(e); releaseArchive(e) }}
        onFocus={(e) => { if (e.target.matches(':focus-visible')) { setHover(true); markArchive() } }}
        onBlur={(e) => { setHover(false); releaseArchive(e) }}
      >
        <span ref={boxRef} className="slot-box">
          {flat && <BookFlat book={book} />}
          {book.current && caption ? <ArchiveCurrentlyMark /> : null}
        </span>
        <BookView elRef={boxRef} book={book} tier={tier} rest={rest} fill={fill} hover={hover && !focus.slug} away={away} faded={others} softFocus={softFocus} reveal={reveal} active={persist || near} onReady={setLive} />
        {caption}
        {note}
      </button>
    </Tag>
  )
}
