import SettingsMenu from './SettingsMenu'
import { hint } from './platform'

const LABEL = { dirty: 'Unsaved', saving: 'Saving…', saved: 'Saved', error: 'Not saved', publishing: 'Publishing…' }

/* Author tools sit on the article’s right edge — same quiet rail as Edit on the preview — so the canvas stays WYSIWYG. */
export default function WriteBar({ status, adding, live, settings, onPublish }) {
  const publishing = status === 'publishing'
  const label = adding ? 'Adding image…' : LABEL[status] || ''
  const state = adding ? 'saving' : status

  return (
    <div className="write-bar">
      <span className="write-status" data-state={state} role="status" aria-live="polite">{label}</span>
      <SettingsMenu {...settings} />
      <button type="button" className="write-publish" aria-busy={publishing} disabled={publishing} title={hint(live ? 'Update' : 'Publish', 'Enter')} onClick={onPublish}>
        {publishing ? (live ? 'Updating…' : 'Publishing…') : (live ? 'Update' : 'Publish')}
      </button>
    </div>
  )
}