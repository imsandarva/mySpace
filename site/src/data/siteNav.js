/* Global nav — same lowercase rail on every public page. */

import { contact } from './identity.js'

export const siteNav = [
  { id: 'home', label: 'home', href: '#/', section: 'home' },
  { id: 'writings', label: 'writings', href: '#/writings', section: 'writings' },
  { id: 'readings', label: 'readings', href: '#/readings', section: 'readings' },
  { id: 'likes', label: 'content i like', href: contact.pinterest.href, external: true },
]