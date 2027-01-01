import { useEffect, useRef } from 'react'
import { home } from '../../../data/home'
import { attachTouch } from './session'

/* Homepage stipple — the destination field for the hands and portrait. The artwork itself (canvas + story clock)
   lives in `session.js` and only pauses/resumes as this component mounts and unmounts. */
export default function TouchStage() {
  const stageRef = useRef(null)
  useEffect(() => attachTouch(stageRef.current), [])
  return (
    <aside ref={stageRef} className="home-touch" aria-label={home.touchLabel}>
      <div className="home-touch-art" aria-hidden="true" />
    </aside>
  )
}
