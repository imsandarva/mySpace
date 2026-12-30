import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../../lib/viewTransition'
import { site } from '../../data/site'

/* Same share control as the prerendered article: native share when the device has it, otherwise copy the public URL. */
export default function PieceShare({ slug, title }) {
  const url = `${site.url}/writing/${slug}/`
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  const idle = canShare ? 'Share' : 'Copy link'
  const [label, setLabel] = useState(idle)
  const [tone, setTone] = useState('')
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const flash = (text, next) => {
    clearTimeout(timer.current)
    setTone('changing')
    const wait = reducedMotion() ? 0 : 180
    timer.current = setTimeout(() => {
      setLabel(text)
      setTone(next)
      if (next === 'copied') timer.current = setTimeout(() => { setLabel(idle); setTone('') }, 2400)
    }, wait)
  }

  const onClick = async () => {
    try {
      if (canShare) await navigator.share({ title, url })
      else { await navigator.clipboard.writeText(url); flash('Link copied', 'copied') }
    } catch (err) {
      if (err?.name === 'AbortError') return
      flash('Couldn’t copy', '')
      timer.current = setTimeout(() => { setLabel(idle); setTone('') }, 2400)
    }
  }

  return (
    <button type="button" className={`end-share${tone === 'changing' ? ' is-changing' : ''}${tone === 'copied' ? ' is-copied' : ''}`} aria-live="polite" aria-label={label} onClick={onClick}>
      {label}
    </button>
  )
}
