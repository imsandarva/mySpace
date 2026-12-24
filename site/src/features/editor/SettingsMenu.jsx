import { useEffect, useRef, useState } from 'react'
import { site } from '../../data/site'
import LinkPreview from './LinkPreview'
import Icon from './icons'

/* The less-used things about a piece, one click away and out of the page: how its link looks when shared, where it lives,
   and the two ways to take it back. */
export default function SettingsMenu({ id, piece, live, onThumb, onSubtitle, onUnpublish, onDelete, onError }) {
  const [open, setOpen] = useState(false)
  const [armed, setArmed] = useState(null)
  const [copied, setCopied] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)

  const close = (refocus) => { setOpen(false); setArmed(null); if (refocus) trigger.current?.focus() }

  useEffect(() => {
    if (!open) return
    const away = (e) => { if (!root.current?.contains(e.target)) close(false) }
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(true) } }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key) }
  }, [open])

  const address = piece.slug ? `${site.url.replace(/^https:\/\//, '')}/writing/${piece.slug}/` : ''
  const ask = (which, run) => { if (armed === which) run(); else setArmed(which) }
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${site.url}/writing/${piece.slug}/`); setCopied(true); window.setTimeout(() => setCopied(false), 1600) } catch { onError?.('Couldn’t copy the address.') }
  }

  return (
    <div className="set" ref={root}>
      <button ref={trigger} type="button" className="write-icon" aria-label="Settings" aria-expanded={open} aria-haspopup="dialog" title="Settings" onClick={() => (open ? close(false) : setOpen(true))}>
        <Icon name="tune" size={18} />
      </button>
      {open && (
        <div className="pop set-pop" role="dialog" aria-label="Settings">
          <section>
            <h2 className="set-label">Subtitle</h2>
            <input className="set-input" value={piece.subtitle || ''} placeholder="Optional line for the writings list" aria-label="Subtitle" onChange={(e) => onSubtitle?.(e.target.value.replace(/\n/g, ' '))} />
            <p className="set-note">Shown on the writings list. The article page does not print it.</p>
          </section>
          <LinkPreview id={id} piece={piece} onThumb={onThumb} onError={onError} />
          <section>
            <h2 className="set-label">Address</h2>
            {address ? (
              <div className="set-address"><span title={address}>{address}</span><button type="button" className="set-btn is-quiet" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>
            ) : <p className="set-note">Chosen from the title when you publish, then it never changes.</p>}
          </section>
          {(live || piece.updatedAt) && (
            <section className="set-danger">
              {live && <button type="button" className={armed === 'unpublish' ? 'is-armed' : ''} onClick={() => ask('unpublish', onUnpublish)}>{armed === 'unpublish' ? 'Confirm: take it off the site' : 'Unpublish'}</button>}
              <button type="button" className={armed === 'delete' ? 'is-armed' : ''} onClick={() => ask('delete', onDelete)}>{armed === 'delete' ? 'Confirm: delete permanently' : 'Delete'}</button>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
