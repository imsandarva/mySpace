import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { home } from '../../../data/home'
import { consumeGatherAfterPaint, shouldPlayGather } from './gatherOnce'
import handsUrl from './hands.bin?url'
import portraitUrl from './portrait.bin?url'

const LABEL = 'Two hands reaching toward each other, drawn in dots. When they touch, the point of contact opens into a portrait.'
const IDLE = { on: false, mode: 'hands', immersive: false }

/* Homepage stipple — dots enter from the whole page, form the two hands in the open right field,
   and when the fingertips touch the point of contact opens into a portrait. */
export default function TouchStage() {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const playIntro = useRef(shouldPlayGather())
  const [ui, setUi] = useState(IDLE)

  /* Build (or rebuild after a lost GL context) the engine on the existing canvas. */
  const boot = useCallback(() => {
    const canvas = canvasRef.current, stage = stageRef.current
    if (!canvas || !stage) return () => {}
    let dead = false
    import('./createTouch')
      .then(({ createTouch }) => createTouch(canvas, { hands: handsUrl, portrait: portraitUrl }, { stage, onUi: setUi, onRestore: () => { engineRef.current?.destroy(); playIntro.current = false; boot() }, playIntro: playIntro.current }))
      .then((engine) => { if (dead) engine?.destroy(); else engineRef.current = engine })
      .catch(() => {})
    return () => { dead = true; engineRef.current?.destroy(); engineRef.current = null }
  }, [])

  useEffect(() => {
    const release = consumeGatherAfterPaint()
    const stop = boot()
    return () => { release(); stop() }
  }, [boot])

  const mode = `${ui.immersive ? ' is-immersive' : ''}`
  return (
    <aside ref={stageRef} className={`home-touch${mode}`} aria-label={LABEL}>
      {createPortal(<canvas ref={canvasRef} className={`home-touch-canvas${mode}`} role="img" aria-label={LABEL} />, document.body)}
      <div className={`home-touch-ui${ui.on ? ' is-on' : ''}${mode}`}>
        <span>{home.touchHints[ui.mode]}</span>
        <button type="button" onClick={() => { setUi(IDLE); engineRef.current?.replay() }}>{home.touchHints.again}</button>
      </div>
    </aside>
  )
}
