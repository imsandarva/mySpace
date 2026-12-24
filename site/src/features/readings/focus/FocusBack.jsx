import Arrow from '../../../ui/Arrow'
import { focusStore } from './focusStore'

/* Dismiss control — sits on the book stage's top-left; label is short, aria stays explicit. */
export default function FocusBack() {
  return (
    <button type="button" className="fl-back" onClick={() => focusStore.close()} aria-label="Back to collection">
      <Arrow kind="left" /><span>Back</span>
    </button>
  )
}