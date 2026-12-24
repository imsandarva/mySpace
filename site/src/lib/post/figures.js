import { walk } from './walk.js'

/* Every figure in reading order. Thumbnail choice and the hero both start from this list. */
export const figuresIn = (doc) => {
  const found = []
  walk(doc, (n) => { if (n.type === 'figure' && n.attrs?.src) found.push(n.attrs) })
  return found
}

/* The first figure in reading order. The published hero starts here. */
export const firstFigure = (doc) => figuresIn(doc)[0] || null

/* Every image file a piece points at. Paths stay relative (`images/…`); the caller decides the folder. */
export const referencedImages = (post) => {
  const files = new Set()
  const add = (src) => { if (typeof src === 'string' && src.startsWith('images/')) files.add(src.split('?')[0]) }
  walk(post?.doc, (n) => {
    if (n.type !== 'figure') return
    add(n.attrs?.src)
    String(n.attrs?.srcset || '').split(',').forEach((part) => add(part.trim().split(/\s+/)[0]))
  })
  add(post?.preview?.src)
  return [...files]
}
