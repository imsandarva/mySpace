import WebglNudgeActions from './WebglNudgeActions'
import WebglNudgeCopy from './WebglNudgeCopy'
import { useWebglNudge } from './useWebglNudge'

/* Centered sheet from below — dismiss only via Okay (#/readings, WebGL off). */
export default function WebglNudgeSheet() {
  const { mounted, visible, dismiss, onTransitionEnd } = useWebglNudge()
  if (!mounted) return null

  return (
    <div className={`wgl-sheet${visible ? ' is-visible' : ''}`} role="presentation">
      <div className="wgl-sheet-backdrop" aria-hidden="true" />
      <div className="wgl-sheet-card" role="dialog" aria-modal="true" aria-labelledby="wgl-sheet-lead" onTransitionEnd={onTransitionEnd}>
        <WebglNudgeCopy />
        <WebglNudgeActions onOkay={dismiss} />
      </div>
    </div>
  )
}