# Viewport policy

Most routes still use a **1280px desktop canvas** on every device (`LAYOUT_VIEWPORT_WIDTH` in `site/src/data/viewport.js`). Routes listed in `FLUID_ROUTES` use `width=device-width` and lay out at the real screen width.

## Fluid routes (mobile-first layout)

| Route | CSS hook | Mobile styles |
| --- | --- | --- |
| `home` | `html.is-route-home` | `styles/home-mobile.css` |
| `writings` | `html.is-route-writings` | `styles/writings-mobile.css` |
| `writing` | `html.is-route-writing` | `styles/article-mobile.css` |
| `readings` | `html.is-route-readings` | `styles/readings-mobile.css` |

`App.jsx` runs `useViewport(route)` so the `<meta name="viewport">` tag switches when you navigate. `html[data-viewport="canvas"]` keeps `min-width: 1280px` (`viewport.css`); fluid routes set `data-viewport="fluid"`.

## Canvas routes (desktop layout on phones)

The write desk (`#/write/…`) and static `/writing/<slug>/` HTML still use the canvas. Visitors pinch-zoom to read them until those routes get fluid layouts.

## Adding a fluid page

1. Add the route name to `FLUID_ROUTES` in `data/viewport.js`.
2. Add a `*-mobile.css` imported from `styles/index.css` (override tokens under `max-width: 899px`, scoped to `is-route-*`).
3. Note the route in this file.