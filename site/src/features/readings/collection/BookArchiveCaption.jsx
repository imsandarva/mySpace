/* Title + author under an archive slot — Inter scale matches the writings feed. */
export default function BookArchiveCaption({ book }) {
  return (
    <span className="bk-meta">
      <span className="bk-title">{book.name}</span>
      <span className="bk-author">{book.author}</span>
    </span>
  )
}