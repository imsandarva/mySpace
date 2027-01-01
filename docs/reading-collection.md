# The 3D reading collection

Real-time hardcover books, built from one reusable model (`hardcover.glb`). On the homepage they sit in the earlier shelf:
the current book large beside its title and the hand-drawn **Currently** ring, then a scrollable rail (“More from the shelf”).
The archive lists every book in a grid. Opening one still flies into the focused view, which is the only place a book can be turned.
Everything lives in `site/src/features/readings/`.

```
features/readings/
  ReadingsPreview.jsx   homepage section: heading + Shelf + inline FocusLayer
  Shelf.jsx             current book + rail (ui/Rail)
  CurrentBook.jsx       featured 3D book, Currently ring, title, author
  AllTile.jsx           last rail stop — link to the archive
  ReadingsPage.jsx      archive page: ArchiveGrid + fixed FocusLayer
  collection/           BookSlot, useSlotTap, ArchiveGrid, ArchiveCurrentlyMark (grid-only currently badge); compositions.js / Collection.jsx are unused by the homepage
  focus/                focusStore, FocusLayer, FocusSheet, FocusBack, FocusScrim, FocusDetails, FocusTools, useRotate, useRotateHint, rotateHint, flip
  view/                 engineStore (lazy load), prefetchReadings (idle + intent warmup), BookView (puts a book into a DOM box), rigHost (one rig, aimed at the shelf or the open stage)
  three/                the 3D layer: engine, clip, residency, rig, poseScript, model, studio, covers, materials, tones, capability, index
  book/                 BookFlat — the flat cover shown only on devices without WebGL
```

## How it fits together

1. **One shared canvas** (`three/engine.js`). A single fixed, pointer-transparent `<canvas class="gl-canvas">` paints into slot boxes. The canvas keeps one stable `z-index: 18` (above the paper scrim at 14) and is never CSS-transformed — iOS often ignores later z-index changes on a composited WebGL canvas, and a transform can blank the layer. Shelf hit targets sit above the canvas (`.rd-page .archive` / `.slot` at 19) so real iOS taps reach the DOM; `html.is-book-focus` drops the archive to 12 so the open book stays visible. Focus chrome (`.fl`) sits at 20 so Back and the details stay tappable.
   Each book is a *view*: a DOM element plus a scene. The canvas is not in document flow, so CSS `overflow` does not clip it — `three/clip.js` scissors each draw to the intersection of the slot, its overflow ancestors (the shelf rail), and the viewport. The viewport stays the full slot, so a book sliding out of the rail is cut, not squashed, and never paints over the featured title. Scroll is listened for in the capture phase, because a rail's scroll does not bubble to the window.
   Views paint in mount order, then any view marked `front` (the open book) paints last. The first book on the shelf is mounted first, so without that the books after it drew over the part of it that overlapped the grid — its lower half — until they finished fading. Opening any later book mostly covered books that were already underneath it, which is why only the first one showed the hole.
2. **Render on demand.** The engine draws only while something is moving (a pose settling, a drag, a flight, a scroll) and only paints views that are actually visible. Poses still settle while off-screen, so a book is already opaque when it enters. Idle page = zero frames. The canvas is fixed and the covers are not “floating” in the layout — they are scissored into each slot’s `getBoundingClientRect()`. During page scroll, one paint per scroll event would leave the WebGL layer a frame behind the moving titles, which reads as parallax on phones; the engine therefore repaints on every animation frame for a short tail after each scroll event (including horizontal shelf rails), until motion settles (same class of fix as parenting the home touch canvas into the poster after the journey settles).
   The DOM node a book is drawn into must already be assigned before `BookView`'s layout effect reads it. React runs that effect before it assigns a **parent** ref, and only dev Strict Mode runs the effect a second time — so the open stage is the previous sibling of `BookView` (the same order as a shelf slot), never its parent. A production build otherwise opens onto an empty stage on every device.
3. **Keep what you've built.** The homepage shelf (`persist`) creates its books as soon as the 3D layer is ready and does not tear them down when they leave the rail or the viewport. Archive books (`useShelfPresence`) latch the first time they come near and stay built for the rest of the page, so scrolling back does not reconstruct them. `view/engineStore.js` imports the 3D layer only if WebGL2 exists (and the visitor hasn't asked to save data). `view/prefetchReadings.js` starts that load after the first page is idle, and immediately if `#/readings` is already open or a readings link is hovered, focused, or pressed. Each slot's box reserves space from the first paint. Only when WebGL is unavailable is a flat cover shown — instead of, never alongside, the 3D book.
4. **Slots are real buttons** (`collection/BookSlot.jsx` + `useSlotTap.js`): keyboard focus, screen-reader names and the focus ring come from the DOM. Hover or keyboard focus lifts the 3D book; mouse `click` and touch `pointerup` open it (iOS often never synthesizes `click` through the canvas overlay).
5. **Leave the route, leave the canvas.** `useReadingsScope` (on `ReadingsPage` and any home preview) calls `engine.purge()` on unmount, clears `rigHost`, and releases focus — the canvas is hidden off `#/readings` so books cannot sit on other pages.

## The model contract (`hardcover.glb`)

One closed hardcover, ≈ 15.7 × 23 × 3 cm, pivot at its centre, front facing +z, spine on the left. Meshes (and material names): `Front`, `Back`, `Spine`, `Pages`.
Front/Back/Spine start neutral grey; `Pages` is ivory. UVs: Front/Back span 0–1 (the back's spine edge is on the right); the Spine runs back-edge → front-edge.
All artwork is therefore drawn **upright**, with `flipY = false` (glTF UVs start top-left).

`three/model.js` loads it once and clones per book. A book's thickness is varied by scaling only the model's depth (`shape.d`), so heft varies while cover proportions stay true.

## Surfaces

`three/covers.js` paints each book's surfaces to canvases; `three/materials.js` turns them into per-book materials:

- **Real artwork wins.** If a book has `cover` (a URL) it is centre-cropped to the board's proportions — never stretched — and the spine/back take its average colour.
- **Otherwise** a typographic cover is set from the book's *true* title and author in the site's two typefaces (Fraunces title, Hanken Grotesk author), in one of three layouts (`a` top-left, `b` framed and centred, `c` label) and one of three materials (`cloth`, `matte`, `board`) — chosen stably from the slug so a book never changes character.
- The **back** is a plain material colour; the **page block** stays ivory (dimmed so the top edge never blows out).
- Texture size is a tier: `sm` 384 (archive and the opened book — the open view reuses this cache so it is 3D on the first frame), `md` 640, `lg` 1024. A flat cover is shown only when WebGL is unavailable, never as a stand-in on top of the canvas. That fallback uses `styles/flat-cover.css`: richer `--tone-flat` colours per accent and always white Fraunces/Hanken type (3D keeps the muted `[data-tone]` tokens).

## Lighting and framing (`three/studio.js`)

Soft image-based light from a procedural room (nothing to download), one gentle key light, no tone mapping (covers keep their true colour),
and a fixed three-quarter camera (FOV 24°, restrained perspective). The contact shadow is a soft ellipse in its **own pass underneath the book** (transparent objects would otherwise draw over it), sized to stay inside the view so it is never clipped.
Fading a book raises a **veil in the page's own colour** instead of making materials transparent — the book stays solid and simply dissolves into the paper.

## Interaction

- **Rest:** still. No idle motion.
- **Hover / keyboard focus:** lifts slightly, comes forward, turns a touch toward you; shadow tightens. Neighbours do not move.
- **Select (`focus/`):** the book *flies* (FLIP) from its place in the collection to the focused view, on `cubic-bezier(0.22, 0.5, 0.2, 1)` rather than the snappy UI ease — that one is nearly finished by 40% of the time, so a book that barely travels (the first, already on the left) looked like it popped to full size. The flight scales **uniformly to the book's own footprint**, not the box (`focus/flip.js` + `three/framing.js`). The open stage frames the book loosely and the shelf frames it tight, so matching the two boxes used to land the book about a quarter too small; the shelf copy then popped to its real size and the collection looked like it had reloaded. The same canvas rig is aimed at the focus stage (`view/rigHost.js`) and marked `front`, so it stays above the shelf for the whole trip — opening does not build a second model. The 3D book eases between poses. A **paper scrim** (`FocusScrim`, z-index 14) fades in under the canvas and focus chrome so the visitor sees a plain field, not the grid behind. On unified chrome the fixed scrim and focus sheet use `inset: 0` (site header stays above at z-index 22) so scroll-lock does not leave a `--header-h` gap where archive titles could peek through; `.fl-inner` top padding follows `--chrome-nav-clear-h` so **Back** clears the rail; shelf copy (`.bk-meta` / `.bk-title` on the archive, `.bk-author` on the rail) fades with the same rules as before. On the homepage the scrim is absolute inside `.rd-stage` (`position: relative`), so it covers that section rather than a distant ancestor. The shelf stays `align-self: start` in that cell: the open view is taller, and stretching the shelf used to drop every book to the bottom, so the flight aimed low and the whole shelf jumped back up on close. Other books **dissolve on the shared canvas** (`faded`) but stay built (`useShelfPresence` in `hooks/`) so closing never rebuilds the shelf. The shelf copy of the opened book hides for the whole trip, including the flight home, so only one copy moves. The focused view's own words arrive after it lands. Nothing navigates — selection is state (`focusStore`), not a route. Archive: scroll locked while open. The lock does not reflow the grid — `scrollbar-gutter: stable` on the page keeps the scrollbar's space, so closing does not shift every book.
- **Rotate:** drag (mouse, pen, touch) turns it about its own axes. On a phone the listeners sit on the window in the capture phase and call `preventDefault` (`useRotate`), because the page scroll and the full-screen canvas would otherwise take the finger; the open book is not cropped by page overflow (only `[data-gl-clip]`, the rail). Arrow keys nudge it. It holds where you leave it (no inertia, no auto-spin). Pitch stops just short of vertical, so top and bottom edges are reachable but the controls never flip. `touch-action: none` applies only to the book's box — everywhere else the page scrolls normally. **Reset view** (discreet icon) returns to the three-quarter pose by the shortest way. On first open, **500 ms after opening** focus, a short **opening dance** (`rotateHint` → `BookRig.beginPoseScript` + `poseScript`) sways the book through a smooth keyframed path and leaves it on a slightly new pose (no snap-back); drag or arrow keys cancel the script — skipped if the visitor already rotated, or under `prefers-reduced-motion`.
- **Close:** `Back to collection`, or **Escape**. Chrome fades but the flying book stays visible; the stage plays the open flight in reverse. The transform is **remeasured at the moment of closing** (`flightTransform`), so it aims at wherever the slot is now and at the size the resting book actually renders. The shelf twin stays hidden until `release()`. Close lifts the archive dim and the slot captions on the same 580 ms flight, so titles and authors are fully opaque by the time the book sits down. The shelf's layout does not change while the view is open, so nothing jumps when it closes. Keyboard focus returns to that book. Leaving the page closes it.
- Homepage: the focused view is **inline** in the Readings section (scrim covers only that stage). Archive: it fills the viewport under the header. Same component, `placement` differs. The open **stage** (`.fl-stage`) is an invisible drag target only — no card, shadow, or fill; the book reads on the paper scrim. Its width is definite (`--fl-stage-h / --fl-stage-ratio`, clamped to the column): WebKit sizes a height + `aspect-ratio` box inside shrink-to-fit parents with `max-width: 100%` to width 0, which left the open book unpainted on iPhone and centred **Back**.

## Performance

- `three` is its own lazy chunk (~157 KB gzipped); the initial bundle is unaffected. The model is 11 KB.
- One WebGL context, one canvas, DPR capped at 2, render-on-demand. Off-screen books are not painted; they are not destroyed.
- Homepage shelf books stay mounted. The archive (`persist`) keeps every book mounted too. `three/residency.js` paints those covers ahead of the visit (`warmCollection`), including the shared WebGL studio. Opening **readings** waits for that cache only when it is not already warm, then draws the grid before the view-transition snapshot, so the collection does not pop in afterwards.
- Textures are tiered. A rig's GPU resources go away when its slot unmounts; the painted covers stay cached.

## Accessibility

Each slot is a `<button>` named "Title, Author. Open"; the canvas is `aria-hidden`. The focused view is a labelled region; the title receives focus on landing.
The book's box is a focusable group ("Drag, or use the arrow keys, to rotate"). **Back** (`FocusBack`, top-left of the stage) and Escape close the view. Reduced motion removes flights and fades and makes poses snap. If 3D is unavailable the focused view shows the flat cover and all text. On the **archive grid**, hover lifts only the slot under the pointer (no peer blur or dim). The book with `current: true` gets `ArchiveCurrentlyMark` (same hand-drawn ring as the shelf) absolutely positioned in the gap between cover and title — no extra grid spacing. On **#/readings** only, when WebGL is unavailable, `WebglNudgeSheet` shows centered copy (`To enable it:` → open URL with **Copy** → enable graphics acceleration). The card sits in the viewport center and moves with transform-only `translateY(100vh → 0)` on `--ease` (`webgl-nudge.css`, `webglNudgeMotion.js`); dismiss **only** via **Okay**.

## Extending

- **Change which books appear on the homepage rail:** `data/home.js` (`shelf` = how many follow the current book). The current book is whichever entry has `current: true`.
- **Change the model:** replace `site/public/assets/hardcover.glb`, keeping mesh names and UV conventions above.
- **Change materials/typography of generated covers:** `three/covers.js` (font/weight constants at the top); colours in `styles/tokens.css`.
- **Debugging:** in dev, `window.__books` exposes the engine (views, frame state).
