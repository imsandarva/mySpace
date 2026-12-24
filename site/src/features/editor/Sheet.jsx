import { useEffect, useRef, useState } from 'react'
import { figureThumbSrc, dropFigureThumb, pickFigureThumb } from '../../lib/post/thumbnail'
import { figuresIn } from '../../lib/post/figures'
import DateField from './DateField'
import Editor from './Editor'
import { ThumbDesk } from './media'
import Notice from './Notice'
import { useAutosize } from './useAutosize'
import WriteBar from './WriteBar'

const hasFiles = (e) => [...e.dataTransfer.types].includes('Files')

/* Title and the line under it are fields; the date is quiet metadata; the body is the document. All of it wears the reading page's type. */
export default function Sheet({ id, piece, status, live, error, onChange, onPublish, onUnpublish, onDelete, onError, onRetry }) {
  const title = useRef(null)
  const focus = useRef(null)
  const insert = useRef(null)
  const file = useRef(null)
  const [dropping, setDropping] = useState(false)
  const [adding, setAdding] = useState(false)

  useAutosize(title, piece.title)
  useEffect(() => { if (!piece.title) title.current?.focus() }, [])

  /* Enter on the title drops into the body — subtitle is edited in Settings and shown on the reading page under the title. */
  const toBody = (e) => { if (e.key === 'Enter') { e.preventDefault(); focus.current?.() } }

  /* Publishing needs a title; say so and put the caret there. */
  const publish = () => {
    if (!piece.title.trim()) { title.current?.focus(); onError('Give it a title to publish.'); return }
    onPublish()
  }

  const figs = figuresIn(piece.doc)
  const desk = {
    many: figs.length > 1,
    chosen: figureThumbSrc(piece),
    pick: (src) => onChange(pickFigureThumb(src)),
    drop: () => onChange(dropFigureThumb()),
  }

  return (
    <ThumbDesk.Provider value={desk}>
      <WriteBar
        status={status}
        adding={adding}
        live={live}
        onPublish={publish}
        settings={{ id, piece, live, onError, onUnpublish, onDelete, onThumb: (patch) => onChange(patch), onSubtitle: (subtitle) => onChange({ subtitle }) }}
      />
      <div
        className={`write-sheet piece${dropping ? ' is-dropping' : ''}`}
        onDragOver={(e) => { if (hasFiles(e)) { e.preventDefault(); setDropping(true) } }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDropping(false) }}
        onDrop={() => setDropping(false)}
      >
        <div className="piece-stack">
          <header className="piece-head">
            <textarea ref={title} className="write-title piece-title article-title" rows={1} value={piece.title} placeholder="Untitled" aria-label="Title" spellCheck onChange={(e) => onChange({ title: e.target.value.replace(/\n/g, ' ') })} onKeyDown={toBody} />
            <p className="piece-meta piece-date article-date"><DateField value={piece.published} onChange={(published) => onChange({ published })} /></p>
          </header>
          <Editor id={id} doc={piece.doc} onChange={(doc) => onChange({ doc })} onError={onError} onBusy={setAdding} insertRef={insert} focusRef={focus} onPickImage={() => file.current?.click()} />
        </div>
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={(e) => { insert.current?.([...e.target.files]); e.target.value = '' }} />
      </div>
      <Notice message={error} onRetry={status === 'error' ? onRetry : null} onDismiss={() => onError('')} />
    </ThumbDesk.Provider>
  )
}
