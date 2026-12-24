/* Home story — paragraphs below the portrait. Each row is one <p>; strings and { link, href } segments inline. */

import { contact } from './identity'

export const homeStory = [
  [
    "this is where i put what i've made, what i've read, and occasionally what i'm thinking about.",
  ],
  [
    'some of that shows up on ',
    { link: 'substack', href: contact.primary.href, external: true },
    '. the rest lives in ',
    { link: 'writings', href: '#/writings' },
    " here — notes and essays i didn't want to lose.",
  ],
  [
    'i also keep a ',
    { link: 'reading collection', href: '#/readings' },
    " on this site — books i'm in, books i've finished, the ones that changed how i think.",
  ],
  [
    "when i'm not writing or reading, i'm usually making something on a screen. more of that is on ",
    { link: 'github', href: 'https://github.com/imsandarva', external: true },
    ' and the usual ',
    { link: 'places', href: contact.pinterest.href, external: true },
    '.',
  ],
  [
    'if you want to say hi, ',
    { link: 'email me', href: `mailto:${contact.email}` },
    ". i read everything, even when i'm slow to reply.",
  ],
]