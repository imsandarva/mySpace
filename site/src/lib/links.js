import { contact } from '../data/identity'

/* Props for any link that leaves the site. A piece hosted here stays in the same tab. */
export const outbound = { target: '_blank', rel: 'noopener noreferrer' }
export const pieceLink = (writing) => (writing.local ? { href: writing.url } : { href: writing.url, ...outbound })

const plainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented

/* Keep the public `/writing/slug/` href, but stay in this document when the visitor is already here. */
export const openLocalPiece = (e, writing) => {
  if (!writing?.local || !plainClick(e)) return
  e.preventDefault()
  const next = `#/writing/${writing.slug}`
  if (location.hash !== next) location.hash = next
}

export const mailto = `mailto:${contact.email}`

/* Everywhere else I live online, in display order. */
export const elsewhere = [contact.pinterest, ...contact.secondary]
