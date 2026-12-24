import { openWebglHelp } from './webglHelp'

export default function WebglNudgeActions({ onOkay }) {
  return (
    <div className="wgl-sheet-actions">
      <button type="button" className="wgl-sheet-btn is-left" onClick={onOkay}>Okay</button>
      <button type="button" className="wgl-sheet-btn is-right" onClick={openWebglHelp}>Enable it</button>
    </div>
  )
}