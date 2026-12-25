import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { consumeGatherAfterPaint, shouldPlayGather } from './gatherOnce'
import handsUrl from './hands.bin?url'

/* Homepage stipple — dots enter from the whole page, then form the hands in the open right field. */
export default function TouchStage() {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const playIntro = useRef(shouldPlayGather())
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current, stage = stageRef.current
    if (!canvas || !stage) return undefined
    let dead = false
    const release = consumeGatherAfterPaint()
    import('./createTouch')
      .then(({ createTouch }) => createTouch(canvas, handsUrl, { stage, onReady: setHint, playIntro: playIntro.current }))
      .then((engine) => { if (dead) engine?.destroy(); else engineRef.current = engine })
      .catch(() => {})
    return () => { dead = true; release(); engineRef.current?.destroy(); engineRef.current = null }
  }, [])

  return (
    <aside ref={stageRef} className="home-touch" aria-label="Two hands reaching toward each other, drawn in dots">
      {createPortal(
        <canvas ref={canvasRef} className="home-touch-canvas" role="img" aria-label="Two hands reaching toward each other, drawn in dots" />,
        document.body
      )}
      <div className={`home-touch-ui${hint ? ' is-on' : ''}`}>
        <span>move through them · press and hold to let them touch</span>
        <button type="button" onClick={() => { setHint(false); engineRef.current?.replay() }}>again</button>
      </div>
    </aside>
  )
}
