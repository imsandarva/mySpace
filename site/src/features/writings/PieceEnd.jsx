import Arrow from '../../ui/Arrow'
import { moreWritings } from '../../lib/writings'
import PieceLink from './PieceLink'
import PieceShare from './PieceShare'

/* End of a piece: the next few writings, a way back to the list, and share. */
export default function PieceEnd({ post }) {
  const more = moreWritings(post.slug)
  return (
    <footer className="piece-end">
      {more.length ? (
        <>
          <h2 className="end-label">More writing</h2>
          <ul className="more-list">
            {more.map((w) => (
              <li key={w.slug}>
                <PieceLink writing={w}>
                  <span className="more-title">{w.title}{w.local ? null : <Arrow kind="out" />}</span>
                  {w.blurb ? <span className="more-blurb">{w.blurb}</span> : null}
                </PieceLink>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <div className="end-row">
        <a className="end-all" href="#/writings"><Arrow kind="left" />All writings</a>
        <PieceShare slug={post.slug} title={`${post.title} — Sandarva`} />
      </div>
    </footer>
  )
}
