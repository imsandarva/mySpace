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
  /* The line under the artwork: first for the hands, then once the portrait has opened. */
  touchHints: {
    hands: 'move through them · press and hold to let them touch',
    look: 'move through him · Z to look closer · X to step back',
    'look-touch': 'pinch to look closer',
    again: 'again',
  },
}
