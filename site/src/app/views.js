import HomePage from '../features/home/HomePage'
import PinPreview from '../features/pin/PinPreview'
import ReadingsPage from '../features/readings/ReadingsPage'
import WritingsStage from '../features/writings/WritingsStage'

/* Route name → page. Adding a page is one line here plus one row in routes.js.
   writings + writing share WritingsStage so the collection stays mounted while a piece is open. */
export const views = {
  home: HomePage,
  writings: WritingsStage,
  writing: WritingsStage,
  readings: ReadingsPage,
  pin: PinPreview,
}

/* Pages that render their own chrome instead of the site shell. */
export const bare = new Set(['pin'])
