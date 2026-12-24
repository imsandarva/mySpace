import CurrentlyReading from '../CurrentlyReading'

/* Beside the book — essay-ui roles match writings page title, article title, and date. */
export default function FocusDetails({ book, headingRef }) {
  return (
    <div className="fl-copy">
      {book.current && <CurrentlyReading />}
      <h2 id="fl-title" ref={headingRef} tabIndex={-1} className="t-detail">{book.name}</h2>
      {book.sub && <p className="detail-sub">{book.sub}</p>}
      <p className="detail-author">{book.author}</p>
    </div>
  )
}
