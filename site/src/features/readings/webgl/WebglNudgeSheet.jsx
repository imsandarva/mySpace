import WebglNudgeActions from './WebglNudgeActions'
import { webglNudgeHint, webglNudgeLead } from './webglHelp'
import { useWebglNudge } from './useWebglNudge'

/* Centered sheet from below with blurred scrim — dismiss only via Okay (#/readings, WebGL off). */
export default function WebglNudgeSheet() {
  const { mounted, visible, dismiss, onTransitionEnd } = useWebglNudge()
  if (!mounted) return null

  return (
    <div className={`wgl-sheet${visible ? ' is-visible' : ''}`} role="presentation">
      <div className="wgl-sheet-backdrop" aria-hidden="true" />
      <div className="wgl-sheet-card" role="dialog" aria-modal="true" aria-labelledby="wgl-sheet-lead" onTransitionEnd={onTransitionEnd}>
        <div className="wgl-sheet-copy">
          <p className="wgl-sheet-lead" id="wgl-sheet-lead">{webglNudgeLead}</p>
          <p className="wgl-sheet-hint">{webglNudgeHint}</p>
        </div>
        <WebglNudgeActions onOkay={dismiss} />
      </div>
    </div>
  )
}