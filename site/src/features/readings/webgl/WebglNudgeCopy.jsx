import { webglNudgeLead } from './webglHelp'
import WebglNudgeCodeBox from './WebglNudgeCodeBox'

export default function WebglNudgeCopy() {
  return (
    <div className="wgl-sheet-copy">
      <p className="wgl-sheet-lead" id="wgl-sheet-lead">{webglNudgeLead}</p>
      <p className="wgl-sheet-enable-k">To enable it:</p>
      <p className="wgl-sheet-step"><span className="wgl-sheet-step-k">Open</span></p>
      <WebglNudgeCodeBox />
      <p className="wgl-sheet-step wgl-sheet-step-after">on a new tab.</p>
      <p className="wgl-sheet-hint">and enable <span className="wgl-sheet-hint-k">Use graphics acceleration when available</span> option.</p>
    </div>
  )
}
