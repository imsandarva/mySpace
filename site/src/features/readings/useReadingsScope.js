import { useEffect } from 'react'
import { focusStore } from './focus/focusStore'
import { peekBookEngine } from './view/engineStore'
import { clearRigHosts } from './view/rigHost'

/* Tear down canvas books when the readings UI leaves the tree (route change or section unmount). */
export function teardownReadings() {
  focusStore.release()
  peekBookEngine()?.getEngine().purge()
  clearRigHosts()
}

export function useReadingsScope() {
  useEffect(() => teardownReadings, [])
}