/* Homepage copy and navigation — the front door reads from here. */

import { contact } from './identity'

export const home = {
  greeting: "hi i'm sandarva.",
  voice: "i'm just someone who loves making things for others.",
  role: {
    lead: 'im currently ',
    link: { label: 'writing here', href: contact.primary.href },
    tail: '.',
  },
  /* Readings shelf: how many books sit beside the current one (archive/home previews). */
  shelf: 10,
  nav: [
    { id: 'home', label: 'home', href: '#/', section: 'home' },
    { id: 'writings', label: 'writings', href: '#/writings', section: 'writings' },
    { id: 'readings', label: 'readings', href: '#/readings', section: 'readings' },
    { id: 'likes', label: 'content i like', href: contact.pinterest.href, external: true },
  ],
}