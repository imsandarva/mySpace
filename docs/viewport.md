# Desktop layout on every device

There is no separate phone layout. The site always paints at **1280px** layout width (`site/src/data/viewport.js`).

## How it is enforced

| Layer | What |
| --- | --- |
| `<meta name="viewport" content="width=1280">` | `site/index.html`, root `index.html`, static writing shells, SSR via `server/page.js` |
| `styles/viewport.css` | `html { min-width: 1280px }` so CSS cannot compact below desktop |
| Features | No `useMedia` narrow branches for layout (e.g. readings shelf uses `compositions.wide` only; Touch journey always uses the right-hand stage field) |

On a physical phone the page may appear smaller until the visitor pinches to zoom; that is intentional.

## Changing the width

Update `LAYOUT_VIEWPORT_WIDTH` / `VIEWPORT_META` in `data/viewport.js`, the meta tags that do not import it, and `--layout-viewport-width` in `viewport.css` together.