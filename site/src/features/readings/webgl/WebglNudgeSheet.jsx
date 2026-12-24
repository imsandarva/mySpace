import WebglNudgeActions from './WebglNudgeActions'
import { webglNudgeMessage } from './webglHelp'
import { useWebglNudge } from './useWebglNudge'

/* iOS-style bottom sheet when WebGL is off on #/readings (page entry or while browsing). */
export default function WebglNudgeSheet() {
  const { mounted, visible, dismiss, onTransitionEnd } = useWebglNudge()
  if (!mounted) return null

  return (
    <div className={`wgl-sheet${visible ? ' is-visible' : ''}`} role="presentation">
      <div className="wgl-sheet-card" role="dialog" aria-modal="true" aria-labelledby="wgl-sheet-body" onTransitionEnd={onTransitionEnd}>
        <p className="wgl-sheet-body" id="wgl-sheet-body">{webglNudgeMessage}</p>
        <WebglNudgeActions onOkay={dismiss} />
      </div>
    </div>
  )
}