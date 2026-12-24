import { outbound } from '../../lib/links'

/* Props for a home-page link — hash and mail stay in-tab; everything else opens out. */
export function homeLinkProps(href, external) {
  if (!external && (href.startsWith('#') || href.startsWith('mailto:'))) return { href }
  return { href, ...outbound }
}