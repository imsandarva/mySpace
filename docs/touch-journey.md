# The Touch journey (homepage artwork)

A ported copy of the standalone `the-touch-journey.html` piece (without post-portrait zoom/pan). Dots drift in from the whole page, form the two reaching hands (Creation of Adam), and when the fingertips touch the view falls into the point of contact, where a single dot opens like a sunflower into a stippled portrait that then turns to colour.

## Layout contract
- One **full-viewport canvas** (`.home-touch-canvas`, fixed, click-through) — all dots travel across the whole page.
- The **stage** (`aside.home-touch`, the open right field) is only the *destination*: hands and portrait are fitted into its rect (`layout.js`). It is re-measured on resize, stage resize and scroll.
- **Phones (≤ 980px):** the stage is a short strip, so the portrait uses the whole screen instead. Once the fingertips touch, the canvas gets `.is-immersive` (paper backdrop). "again" replays the story.

## Modules (`features/home/touch/`)
| File | Responsibility |
| --- | --- |
| `TouchStage.jsx` | React shell: the stage field + hint line; attaches/detaches the session |
| `session.js` | Page-load singleton: creates the canvas + engine, attach/detach/replay, rebuild on GL context loss |
| `createTouch.js` | Composition: world state, frame loop, `attach`/`detach` (pause) /replay |
| `settings.js` | Story tunables (`HAND_ZOOM` is the scripted dive through the fingertips, not user zoom) |
| `story.js` | Story camera position over time, reach spring, journey trigger |
| `handDots.js` | Hand dots: gather, cursor push, ripple, fly-through |
| `simulate.js` | Portrait cursor physics (analytic damped springs) |
| `input.js` | Window-level pointer for scatter and press-and-hold on the hands |
| `layout.js` | Stage → hands scale, viewport dot scale (`viewportDotScale` in `settings.js`), portrait field, cursor radius |
| `portraitData.js`, `decodeHands.js` | Unpack `portrait.bin` / `hands.bin` |
| `portraitGl.js`, `handsGl.js`, `glKit.js`, `shaders.js` | WebGL2 instanced rendering (shaders unchanged from the original; `uZoom`/`uPan` fixed at identity) |

Data: `hands.bin` loads first; `portrait.bin` (750 KB, 73,686 dots) is fetched on idle while the hands arrive. The journey cannot start until it is ready.

Hand dot **radius** uses the original viewport stipple size while dots are scattered (`dotScale`), then eases to the stage fit scale (`hs`) as each dot settles into the artwork so the formed hands keep correct proportions in the right field.

## Behaviour notes
- Interactions: move through dots to scatter; press and hold on the hands to touch (an auto-touch plays on first load); move through the portrait dots after it opens. No keyboard/trackpad/pinch zoom.
- The canvas never steals page scroll; links and buttons are not intercepted.
- Hint copy (hands phase only): `data/home.js` → `touchHints.hands`.
- **One session per page load** (`session.js`, outside React). The canvas and engine are created on first visit and never rebuilt by navigation: leaving home *detaches* (no frames, no listeners, canvas hidden, state kept), returning *attaches* the new stage and resumes exactly where it stopped — mid-gather, mid-dive, or the finished portrait. A hidden tab pauses the story clock the same way. A full reload plays the journey from the start. Reduced motion skips the dive and cross-fades.
- Needs WebGL2. A lost GL context rebuilds the engine in place.