import ChevronLeft from '../../../ui/ChevronLeft'
import { focusStore } from './focusStore'

/* Dismiss control — above the stage, inset left; iOS chevron + short label. */
export default function FocusBack() {
  return (
    <button type="button" className="fl-back" onClick={() => focusStore.close()} aria-label="Back to collection">
      <ChevronLeft /><span>back</span>
    </button>
  )
}