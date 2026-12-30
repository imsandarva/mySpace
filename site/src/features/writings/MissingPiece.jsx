import Arrow from '../../ui/Arrow'

/* Same quiet missing state as the prerendered article page. */
export default function MissingPiece() {
  return (
    <article className="piece">
      <div className="piece-stack">
        <a className="back" href="#/"><Arrow kind="left" />Home</a>
        <h1 className="piece-title">This piece isn’t here.</h1>
        <p className="piece-dek">It may have been unpublished, or the link is mistyped.</p>
      </div>
    </article>
  )
}
