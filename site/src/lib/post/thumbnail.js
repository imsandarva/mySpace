import { figuresIn } from './figures.js'

/* One thumbnail for the writings list and for a shared link. It is independent of the article hero:
   a dedicated paste wins; otherwise a chosen figure; otherwise the first figure; `none` means no image. */

export const THUMB_AUTO = 'auto'
export const THUMB_NONE = 'none'

export const figuresOf = (doc) => figuresIn(doc)

const figureThumb = (post) => {
  const figs = figuresOf(post?.doc)
  if (!figs.length || post?.thumb === THUMB_NONE) return null
  if (typeof post?.thumb === 'string' && post.thumb !== THUMB_AUTO) {
    const hit = figs.find((fig) => fig.src === post.thumb)
    if (hit) return hit
  }
  return figs[0]
}

/* The image a reader (or a crawler) should treat as this piece's thumbnail. */
export const resolveThumb = (post) => {
  if (post?.preview?.src) {
    const fig = figuresOf(post.doc).find((item) => item.src === post.preview.src)
    return { src: post.preview.src, srcset: post.preview.srcset || fig?.srcset || '', width: post.preview.width, height: post.preview.height, from: 'preview' }
  }
  const fig = figureThumb(post)
  return fig ? { ...fig, from: 'figure' } : null
}

/* Which in-article figure is currently the thumbnail. Empty when a pasted image won, or when there is none. */
export const figureThumbSrc = (post) => {
  if (post?.preview?.src) return ''
  return figureThumb(post)?.src || ''
}

export const pickFigureThumb = (src) => ({ preview: null, thumb: src })
export const dropFigureThumb = () => ({ preview: null, thumb: THUMB_NONE })
export const useArticleThumb = () => ({ preview: null, thumb: THUMB_AUTO })
export const setPreviewThumb = (preview) => ({ preview })
export const clearPreviewThumb = () => ({ preview: null })
