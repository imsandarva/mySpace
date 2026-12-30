import { pieceLink, openLocalPiece } from '../../lib/links'
import { warmPiece } from '../../lib/post/loadPiece'

/* Real article URL for new tabs and no-JS; in this visit, open it without leaving the page. */
export default function PieceLink({ writing, children, ...rest }) {
  const warm = () => { if (writing.local) warmPiece(writing.slug) }
  return (
    <a
      {...pieceLink(writing)}
      {...rest}
      onClick={(e) => { rest.onClick?.(e); openLocalPiece(e, writing) }}
      onPointerEnter={(e) => { rest.onPointerEnter?.(e); warm() }}
      onFocus={(e) => { rest.onFocus?.(e); warm() }}
    >
      {children}
    </a>
  )
}
