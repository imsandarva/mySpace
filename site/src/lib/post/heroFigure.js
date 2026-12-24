/* First in-content figure becomes the farza-style hero banner; it is not repeated in the prose column. */

export const splitHeroFigure = (doc) => {
  const nodes = doc?.content
  if (!nodes?.length) return { hero: null, doc }
  const at = nodes.findIndex((n) => n.type === 'figure' && n.attrs?.src)
  if (at < 0) return { hero: null, doc }
  return {
    hero: nodes[at].attrs,
    doc: { ...doc, content: [...nodes.slice(0, at), ...nodes.slice(at + 1)] },
  }
}