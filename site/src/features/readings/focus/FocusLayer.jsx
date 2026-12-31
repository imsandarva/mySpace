import { bookBySlug } from '../../../lib/books'
import FocusSheet from './FocusSheet'
import { useEffect } from 'react'
import { useFocus } from './focusStore'

/* Where the focused view lives. `inline` sits inside its section (homepage); otherwise it fills the viewport under the header
   (archive). Same component, same behaviour — only the placement differs. Renders nothing until a book is opened. */
export default function FocusLayer({ inline = false }) {
  const focus = useFocus()
  const book = focus.slug && bookBySlug(focus.slug)
  useEffect(() => {
    const root = document.documentElement
    if (book) root.classList.add('is-book-focus')
    else root.classList.remove('is-book-focus')
    return () => root.classList.remove('is-book-focus')
  }, [book])
  return book ? <FocusSheet key={book.slug} book={book} focus={focus} inline={inline} /> : null
}
