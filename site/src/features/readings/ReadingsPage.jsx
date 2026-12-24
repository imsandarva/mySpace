import { books } from '../../lib/books'
import ArchiveGrid from './collection/ArchiveGrid'
import FocusLayer from './focus/FocusLayer'
import { useFocus } from './focus/focusStore'
import ReadingsPageHead from './ReadingsPageHead'
import { useReadingsScope } from './useReadingsScope'

/* The complete shelf — same chrome as home, same 3D books and focus flight as before. */
export default function ReadingsPage() {
  useReadingsScope()
  const focused = !!useFocus().slug

  return (
    <div className="rd-page">
      <ReadingsPageHead count={books.length} />
      <section className={`archive${focused ? ' is-shelf-dimmed' : ''}`} aria-label="All books" aria-hidden={focused || undefined}>
        <ArchiveGrid inert={focused} />
      </section>
      <FocusLayer />
    </div>
  )
}