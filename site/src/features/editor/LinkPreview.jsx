import { useRef, useState } from 'react'
import { site } from '../../data/site'
import { figuresOf, resolveThumb, useArticleThumb, dropFigureThumb, pickFigureThumb, setPreviewThumb, clearPreviewThumb } from '../../lib/post/thumbnail'
import { upload } from './api'
import { clipboardImages } from './paste'

const host = site.url.replace(/^https:\/\//, '')

/* How the piece looks when its link is shared, and the controls that choose the thumbnail. */
export default function LinkPreview({ id, piece, onThumb, onError }) {
  const file = useRef(null)
  const [busy, setBusy] = useState(false)
  const figs = figuresOf(piece.doc)
  const thumb = resolveThumb(piece)
  const media = (rel) => `/media/draft/${id}/${rel}`
  const subtitle = piece.subtitle?.trim()
  const one = figs.length === 1
  const usingArticle = one && !piece.preview?.src && !!thumb

  const take = async (picked) => {
    if (!picked) return
    setBusy(true)
    try {
      const saved = await upload(id, picked, 'preview')
      if (figuresOf(piece.doc).some((fig) => fig.src === saved.src)) onThumb(pickFigureThumb(saved.src))
      else onThumb(setPreviewThumb({ src: saved.src, srcset: saved.srcset, width: saved.width, height: saved.height }))
    } catch (err) { onError?.(err.message) }
    setBusy(false)
  }

  const onPaste = (e) => {
    const images = clipboardImages(e.clipboardData)
    if (!images.length) return
    e.preventDefault()
    take(images[0])
  }

  const onDrop = (e) => {
    const images = clipboardImages(e.dataTransfer)
    if (!images.length) return
    e.preventDefault()
    take(images[0])
  }

  return (
    <section onPaste={onPaste}>
      <h2 className="set-label">Link preview</h2>
      {one && (
        <label className="set-check">
          <input type="checkbox" checked={usingArticle} onChange={(e) => onThumb(e.target.checked ? useArticleThumb() : dropFigureThumb())} />
          <span>Use the image in the article as thumbnail</span>
        </label>
      )}
      {figs.length > 1 && <p className="set-note set-note-first">Choose Thumbnail on an image in the piece.</p>}
      <div className={`set-card${thumb ? '' : ' is-text'}`}>
        {thumb && <img src={media(thumb.src)} alt="" />}
        <p className="set-card-title">{piece.title.trim() || 'Untitled'}</p>
        {subtitle ? <p className="set-card-text">{subtitle}</p> : null}
        <p className="set-card-host">{host}</p>
      </div>
      <input
        className="set-input set-paste"
        readOnly
        value=""
        placeholder={busy ? 'Adding image…' : 'Paste an image, or click to choose'}
        aria-label="Paste or choose a thumbnail image"
        disabled={busy}
        onClick={() => file.current?.click()}
        onDragOver={(e) => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault() }}
        onDrop={onDrop}
      />
      {piece.preview?.src && (
        <div className="set-row">
          <button type="button" className="set-btn is-quiet" onClick={() => onThumb(clearPreviewThumb())}>Remove pasted image</button>
        </div>
      )}
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => { const picked = e.target.files?.[0]; e.target.value = ''; take(picked) }} />
    </section>
  )
}
