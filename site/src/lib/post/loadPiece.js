/* One published piece, fetched only when someone opens it. The homepage never downloads article bodies. */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const held = new Map()

const read = async (slug) => {
  try {
    const res = await fetch(`writing/${slug}/post.json`, { cache: 'no-cache' })
    if (!res.ok) return null
    const post = await res.json()
    return post?.slug === slug && post?.doc ? post : null
  } catch { return null }
}

/* Session memory only: a manual reload drops this and asks the network again. */
export function loadPiece(slug) {
  if (!SLUG.test(slug || '')) return Promise.resolve(null)
  if (!held.has(slug)) held.set(slug, read(slug).then((post) => { held.set(slug, post); return post }))
  const hit = held.get(slug)
  return hit && typeof hit.then === 'function' ? hit : Promise.resolve(hit)
}

export const peekPiece = (slug) => {
  if (!held.has(slug)) return undefined
  const hit = held.get(slug)
  return hit && typeof hit.then === 'function' ? undefined : hit
}

export const warmPiece = (slug) => { loadPiece(slug) }
