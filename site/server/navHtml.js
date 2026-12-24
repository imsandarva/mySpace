import { siteNav } from '../src/data/siteNav.js'
import { esc } from '../src/lib/post/markup.js'

/* Static pages reuse the same lowercase rail as the React shell (`features/chrome/SiteNav`). */
export const renderSiteRail = ({ prefix = '../../', currentSection = 'writings' } = {}) => {
  const link = (item) => {
    const href = item.external ? item.href : `${prefix}${item.href.replace(/^\//, '')}`
    const current = !item.external && item.section === currentSection ? ' aria-current="page"' : ''
    const ext = item.external ? ' target="_blank" rel="noopener noreferrer"' : ''
    return `<a class="home-link site-rail-link" href="${esc(href)}"${current}${ext}>${esc(item.label)}</a>`
  }
  return `<nav class="site-rail" aria-label="Site">${siteNav.map(link).join('')}</nav>`
}