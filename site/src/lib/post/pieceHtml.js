import { splitHeroFigure } from './heroFigure.js'
import { renderDoc, renderHeroFigure } from './markup.js'

/* Same HTML the prerendered reading page uses, with image paths from the site root. */
export const pieceHtml = (post) => {
  const resolve = (src) => `writing/${post.slug}/${src}`
  const { hero, doc } = splitHeroFigure(post.doc)
  return { banner: hero ? renderHeroFigure(hero, resolve) : '', body: renderDoc(doc, resolve) }
}
