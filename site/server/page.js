import { featurePhotoSitePath } from '../src/data/featurePhoto.js'
import { VIEWPORT_META } from '../src/data/viewport.js'
import { site } from '../src/data/site.js'
import { formatDate } from '../src/lib/post/dates.js'
import { excerpt } from '../src/lib/post/excerpt.js'
import { splitHeroFigure } from '../src/lib/post/heroFigure.js'
import { esc, renderDoc, renderHeroFigure } from '../src/lib/post/markup.js'
import { resolveThumb } from '../src/lib/post/thumbnail.js'
import { renderSiteRail } from './navHtml.js'
import { shareScript } from './share.js'

/* A finished reading page: farza-style article HTML with unified chrome, for share previews and no-JS reading. */

const abs = (p) => new URL(String(p).replace(/^\//, ''), `${site.url}/`).href

const ARROWS = { left: 'M13 8H3M7 4 3 8l4 4', right: 'M3 8h10M9 4l4 4-4 4', out: 'M5 11l6-6M6 5h5v5' }

const arrow = (kind) => {
  const d = ARROWS[kind]
  return `<svg class="arrow is-${kind}" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}

const blurb = (post) => {
  const text = (post.subtitle || excerpt(post.doc) || '').replace(/\s+/g, ' ').trim()
  if (!text) return `A piece by ${site.author}.`
  return text.length > 180 ? `${text.slice(0, 177).trim()}…` : text
}

const shell = ({ title, description, cssHref, canonical, image, extra = '', body, editLink = '' }) => `<!DOCTYPE html>
<html lang="en" class="is-unified">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="${VIEWPORT_META}" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="${esc(site.author)}" />
  <meta name="theme-color" content="#ffffff" />
  <link rel="canonical" href="${esc(canonical)}" />
  ${extra}
  <link rel="stylesheet" href="${esc(cssHref)}" />
</head>
<body class="essay">
  <a class="skip" href="#article">Skip to content</a>
  ${editLink}
  <header class="site-header">
    <div class="wrap site-header-row">${renderSiteRail({ prefix: '../../', currentSection: 'writings' })}</div>
  </header>
  <main id="article" tabindex="-1">${body}</main>
  <script>${shareScript()}</script>
</body>
</html>`

const more = (items) => items.length ? `<h2 class="end-label">More writing</h2>
      <ul class="more-list">${items.map((w) => `<li><a href="${esc(w.href)}"${w.external ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="more-title">${esc(w.title)}${w.external ? arrow('out') : ''}</span>${w.blurb ? `<span class="more-blurb">${esc(w.blurb)}</span>` : ''}</a></li>`).join('')}</ul>` : ''

const ending = (items) => `<footer class="piece-end">
      ${more(items)}
      <div class="end-row">
        <a class="end-all" href="../../#/writings">${arrow('left')}All writings</a>
        <button type="button" class="end-share" data-share data-copy-label="Copy link" data-copied-label="Link copied" hidden aria-live="polite">Copy link</button>
      </div>
    </footer>`

const ogDims = (size) => size ? `<meta property="og:image:width" content="${size.width}" />
  <meta property="og:image:height" content="${size.height}" />` : ''

const tags = (post, description, canonical, image, ogSize) => {
  const json = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description,
    datePublished: post.published, dateModified: post.updatedAt || post.published,
    author: { '@type': 'Person', name: site.author }, ...(image ? { image } : {}), mainEntityOfPage: canonical,
  }).replace(/</g, '\\u003c')
  const picture = image ? `<meta property="og:image" content="${esc(image)}" />
  ${ogDims(ogSize)}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${esc(image)}" />` : `<meta name="twitter:card" content="summary" />`
  return `<meta property="og:type" content="article" />
  <meta property="og:site_name" content="${esc(site.name)}" />
  <meta property="og:title" content="${esc(post.title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  ${picture}
  <meta name="twitter:title" content="${esc(post.title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta property="article:published_time" content="${esc(post.published)}" />
  <script type="application/ld+json">${json}</script>`
}

const articleHero = (post) => {
  const resolve = (src) => `./${src}`
  const { hero, doc } = splitHeroFigure(post.doc)
  const banner = hero ? renderHeroFigure(hero, resolve) : ''
  return { banner, doc }
}

/* Share the thumbnail file itself. An older cropped og file is used only when the piece has no thumbnail. */
const shareOf = (post) => {
  const thumb = resolveThumb(post)
  if (thumb?.src) {
    const size = thumb.width && thumb.height ? { width: thumb.width, height: thumb.height } : null
    return { image: abs(`writing/${post.slug}/${thumb.src}`), size }
  }
  if (post.og) return { image: abs(`writing/${post.slug}/${post.og}`), size: { width: 1200, height: 630 } }
  return { image: '', size: null }
}

export const renderArticle = ({ post, cssHref, edit = false, more: next = [] }) => {
  const description = blurb(post)
  const canonical = abs(`writing/${post.slug}/`)
  const { image, size: ogSize } = shareOf(post)
  const { banner, doc } = articleHero(post)
  const editLink = edit ? `<a class="piece-edit" href="../../#/write/${esc(post.id)}">Edit</a>` : ''
  const body = `<article class="piece">
    <div class="piece-stack">
      <header class="piece-head">
        <h1 class="piece-title article-title">${esc(post.title)}</h1>
        ${post.subtitle?.trim() ? `<p class="piece-dek article-dek">${esc(post.subtitle.trim())}</p>` : ''}
        <p class="piece-meta piece-date article-date"><time datetime="${esc(post.published)}">${esc(formatDate(post.published))}</time></p>
      </header>
      ${banner}
      <div class="prose post-content article-body">${renderDoc(doc, (src) => `./${src}`)}</div>
      ${ending(next)}
    </div>
  </article>`
  return shell({ title: `${post.title} — ${site.name}`, description, cssHref, canonical, image, extra: tags(post, description, canonical, image, ogSize), body, editLink })
}

export const renderMissing = (cssHref) => shell({
  title: `Not found — ${site.name}`,
  description: site.description,
  cssHref,
  canonical: abs(''),
  image: abs(featurePhotoSitePath),
  body: `<article class="piece"><div class="piece-stack"><a class="back" href="../../#/">${arrow('left')}Home</a><h1 class="piece-title">This piece isn’t here.</h1><p class="piece-dek">It may have been unpublished, or the link is mistyped.</p></div></article>`,
})