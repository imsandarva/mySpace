import { useEffect, useState } from 'react'

let played = false

/* True only for the first entrance of the writings list. The class drops after the rise finishes so a later show cannot replay it. */
export function useWritingsIntro() {
  const [intro, setIntro] = useState(() => !played)
  useEffect(() => {
    played = true
    if (!intro) return undefined
    const t = window.setTimeout(() => setIntro(false), 1000)
    return () => window.clearTimeout(t)
  }, [intro])
  return intro
}
