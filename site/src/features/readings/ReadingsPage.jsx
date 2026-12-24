import ArchiveGrid from './collection/ArchiveGrid'
import FocusLayer from './focus/FocusLayer'
import { useFocus } from './focus/focusStore'
import ReadingsPageHead from './ReadingsPageHead'
import { useReadingsScope } from './useReadingsScope'
import WebglNudgeSheet from './webgl/WebglNudgeSheet'

/* The complete shelf — same chrome as home, same 3D books and focus flight as before. */
export default function ReadingsPage() {
  useReadingsScope()
  const focus = useFocus()
  const focused = !!focus.slug
  /* Dim only while the book is held open. Close starts the restore so captions ride the flight home. */
  const dimmed = focused && !focus.closing

  return (
    <div className="rd-page">
      <ReadingsPageHead />
      <section className={`archive${dimmed ? ' is-shelf-dimmed' : ''}`} aria-label="All books" aria-hidden={focused || undefined}>
        <ArchiveGrid inert={focused} />
      </section>
      <FocusLayer />
      <WebglNudgeSheet />
    </div>
  )
}