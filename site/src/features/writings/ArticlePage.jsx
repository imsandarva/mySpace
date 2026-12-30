import { useEffect, useState } from 'react'
import { formatDate } from '../../lib/post/dates'
import { loadPiece, peekPiece } from '../../lib/post/loadPiece'
import { pieceHtml } from '../../lib/post/pieceHtml'
import { writings } from '../../lib/writings'
import MissingPiece from './MissingPiece'
import PieceEnd from './PieceEnd'

const listed = (slug) => writings.find((w) => w.local && w.slug === slug)

/* Reading view for a piece already on this site. The body arrives only when this page opens. */
export default function ArticlePage({ route }) {
  const slug = route.params.slug
  const entry = listed(slug)
  const [post, setPost] = useState(() => peekPiece(slug))

  useEffect(() => {
    let live = true
    const known = peekPiece(slug)
    if (known !== undefined) { setPost(known); return undefined }
    setPost(undefined)
    loadPiece(slug).then((next) => { if (live) setPost(next) })
    return () => { live = false }
  }, [slug])

  useEffect(() => { if (post === null) document.title = 'Not found — Sandarva' }, [post])

  if (post === null) return <MissingPiece />
  if (!post) {
    if (!entry) return null
    return (
      <article className="piece">
        <div className="piece-stack">
          <header className="piece-head">
            <h1 className="piece-title article-title">{entry.title}</h1>
            {entry.subtitle ? <p className="piece-dek article-dek">{entry.subtitle}</p> : null}
            <p className="piece-meta piece-date article-date"><time dateTime={entry.published}>{entry.date}</time></p>
          </header>
        </div>
      </article>
    )
  }

  const { banner, body } = pieceHtml(post)
  const dek = post.subtitle?.trim()
  return (
    <>
      {import.meta.env.DEV && post.id ? <a className="piece-edit" href={`#/write/${post.id}`}>Edit</a> : null}
      <article className="piece">
        <div className="piece-stack">
          <header className="piece-head">
            <h1 className="piece-title article-title">{post.title}</h1>
            {dek ? <p className="piece-dek article-dek">{dek}</p> : null}
            <p className="piece-meta piece-date article-date"><time dateTime={post.published}>{formatDate(post.published)}</time></p>
          </header>
          {banner ? <div dangerouslySetInnerHTML={{ __html: banner }} /> : null}
          <div className="prose post-content article-body" dangerouslySetInnerHTML={{ __html: body }} />
          <PieceEnd post={post} />
        </div>
      </article>
    </>
  )
}
