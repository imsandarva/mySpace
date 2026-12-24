import { createContext } from 'react'

/* Draft images are served from the dev server. The document itself only stores `images/…`. */
export const MediaBase = createContext('')

/* Which figure is the thumbnail, and how a figure claims or drops that role. Settings and figures share this. */
export const ThumbDesk = createContext({ many: false, chosen: '', pick: () => {}, drop: () => {} })
