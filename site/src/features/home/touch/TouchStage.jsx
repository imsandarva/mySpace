import { useEffect, useRef, useState } from 'react'
import handsUrl from './hands.bin?url'

/* Homepage stipple — The Touch, filling the open right field. */
export default function TouchStage() {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    let dead = false
    import('./createTouch')
      .then(({ createTouch }) => createTouch(canvas, handsUrl, { onReady: setHint }))
      .then((engine) => { if (dead) engine?.destroy(); else engineRef.current = engine })
      .catch(() => {})
    return () => { dead = true; engineRef.current?.destroy(); engineRef.current = null }
  }, [])

  return (
    <aside className="home-touch" aria-label="Two hands reaching toward each other, drawn in dots">
      <canvas ref={canvasRef} className="home-touch-canvas" role="img" aria-label="Two hands reaching toward each other, drawn in dots" />
      <div className={`home-touch-ui${hint ? ' is-on' : ''}`}>
        <span>move through them · press and hold to let them touch</span>
        <button type="button" onClick={() => { setHint(false); engineRef.current?.replay() }}>again</button>
      </div>
    </aside>
  )
}
