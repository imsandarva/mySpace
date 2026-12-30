# The Touch journey (homepage artwork)

A ported, logic-for-logic copy of the standalone `the-touch-journey.html` piece. Dots drift in from the whole page, form the two reaching hands (Creation of Adam), and when the fingertips touch the camera falls into the point of contact, where a single dot opens like a sunflower into a stippled portrait that then turns to colour.

## Layout contract
- One **full-viewport canvas** (`.home-touch-canvas`, fixed, click-through) — all dots travel across the whole page.
- The **stage** (`aside.home-touch`, the open right field) is only the *destination*: hands and portrait are fitted into its rect (`layout.js`). It is re-measured on resize, stage resize and scroll.
- **Phones (≤ 980px):** the stage is a short strip, so the portrait uses the whole screen instead. Once the fingertips touch, the canvas gets `.is-immersive` (paper backdrop, owns touch: pinch/drag), and the hint line floats above it. "again" restores the page.

## Modules (`features/home/touch/`)
| File | Responsibility |
| --- | --- |
| `TouchStage.jsx` | React shell: portals the canvas, shows the hint line, boots/restarts the engine |
| `createTouch.js` | Composition: world state, frame loop, replay/destroy |
| `settings.js` | Every tunable and the story timeline |
| `story.js` | Camera/dot position over time, reach spring, journey trigger, hint state |
| `handDots.js` | Hand dots: gather, cursor push, ripple, fly-through |
| `simulate.js` | Portrait cursor physics (analytic damped springs) |
| `camera.js` / `input.js` | Zoom + pan springs / window-level pointer, key (Z·X), wheel, pinch |
| `layout.js` | Stage → hands scale, portrait field, cursor radius |
| `portraitData.js`, `decodeHands.js` | Unpack `portrait.bin` / `hands.bin` |
| `portraitGl.js`, `handsGl.js`, `glKit.js`, `shaders.js` | WebGL2 instanced rendering (shaders are verbatim from the original) |

Data: `hands.bin` (5 bytes/dot) loads first; `portrait.bin` (750 KB, 73,686 dots) is fetched and built on idle while the hands arrive. The journey cannot start until it is ready.

## Behaviour notes
- Interactions: move through dots to scatter; press and hold on the hands to touch (an auto-touch plays on first load); after the portrait opens, **Z** zooms in, **X** steps back, drag pans, pinch (trackpad or touch) zooms.
- Page scrolling is never hijacked until the portrait is zoomed in; links and buttons are never intercepted.
- Plays once per full page load (`gatherOnce.js`); returning home via the nav shows the formed hands. Reduced motion skips the dive and cross-fades.
- Needs WebGL2; without it the artwork is simply not shown. A lost GL context rebuilds the engine in place (no page reload).
- The canvas draws only when something changed, and pauses while the tab is hidden; DPR is capped at 2.
