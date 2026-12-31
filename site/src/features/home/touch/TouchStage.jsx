import { useEffect, useRef, useState } from 'react'
import { home } from '../../../data/home'
import { useMedia } from '../../../hooks/useMedia'
import { attachTouch, replayTouch } from './session'

const IDLE = { on: false, immersive: false }

/* Homepage stipple — the destination field for the hands and portrait. The artwork itself (canvas + story clock)
   lives in `session.js` and only pauses/resumes as this component mounts and unmounts. */
export default function TouchStage() {
  const stageRef = useRef(null)
  const [ui, setUi] = useState(IDLE)
  const finger = useMedia('(pointer: coarse)')

  useEffect(() => attachTouch(stageRef.current, setUi), [])

  const mode = ui.immersive ? ' is-immersive' : ''
  return (
    <aside ref={stageRef} className={`home-touch${mode}`} aria-label={home.touchLabel}>
      <div className="home-touch-art" aria-hidden="true" />
      <div className={`home-touch-ui${ui.on ? ' is-on' : ''}${mode}`}>
        <span>{finger ? home.touchHints.handsTouch : home.touchHints.hands}</span>
        <button type="button" onClick={() => { setUi(IDLE); replayTouch() }}>{home.touchHints.again}</button>
      </div>
    </aside>
  )
}
