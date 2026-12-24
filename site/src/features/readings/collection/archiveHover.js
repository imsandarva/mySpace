import { useSyncExternalStore } from 'react'

/* Which archive slot is hovered (pointer or focus) — peers dim on the shared canvas. */
let slug = null
const subs = new Set()
const emit = () => subs.forEach((fn) => fn())
export const archiveHover = {
  get: () => slug,
  set: (next) => { if (slug === next) return; slug = next; emit() },
  clear: () => archiveHover.set(null),
  subscribe: (fn) => { subs.add(fn); return () => subs.delete(fn) },
}
export function useArchiveHover() { return useSyncExternalStore(archiveHover.subscribe, archiveHover.get, () => null) }

/** Canvas defocus for non-hovered archive peers (CSS blur handles slot copy; see peerBlur.js). */
export const ARCHIVE_PEER_BLUR = 1