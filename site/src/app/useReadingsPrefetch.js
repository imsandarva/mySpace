import { useEffect } from 'react'
import { watchReadingsPrefetch } from '../features/readings/view/prefetchReadings'

/* Composition hook: start readings warmup from the shell, without putting that logic in App. */
export function useReadingsPrefetch() {
  useEffect(() => watchReadingsPrefetch(), [])
}
