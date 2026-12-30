# Sandarva — personal website

A typography-led, editorial personal website: a masthead hero, Writings, and a tactile **3D reading collection**.
React 18 + Vite, hash-routed, deployed as static files.

| Doc | What it covers |
| --- | --- |
| [architecture.md](architecture.md) | Folder map, layering rules, routing, scroll and transitions |
| [design-system.md](design-system.md) | Typography system (fonts, scale, roles), colour, motion language, shared UI |
| [reading-collection.md](reading-collection.md) | The 3D books: engine, GLB contract, covers, focus view, performance, accessibility |
| [content-guide.md](content-guide.md) | How to add writings, books and cover art; how to re-compose the homepage |

## Working on it

```bash
cd site
npm install
npm run dev        # http://localhost:5173
npm run build      # writes the site into site/dist (what Netlify publishes)
```

- The source lives in `site/`. Essays live in `content/writing`. Netlify runs `npm run build` on every push (`netlify.toml`) and publishes `site/dist`, so a new published date goes live without a separate local rebuild.
- `feature_photo.webp` at the repository root is the homepage portrait. `npm run dev` / `npm run build` copies it into `site/public/` for Vite; nothing else duplicates it. Article link previews use that piece’s thumbnail, and show no image when none is set.
- `site/public/assets/` is copied into the build as-is — that is where `hardcover.glb` and book covers live.
- Hash routes: `#/` (home), `#/writings`, `#/writing/<slug>` (a piece, opened without leaving the page), `#/readings`, and the hidden `#/pin` (Pinterest widget comparison). Shared article links stay `/writing/<slug>/`.

## Principles the code follows

1. **Thin composition layers.** `main.jsx` and `App.jsx` only wire modules together; logic lives in small, single-purpose files (none over ~200 lines).
2. **Content is data.** Writings, books, identity and homepage curation are plain files in `src/data/`; nothing is hard-coded into components.
3. **No stand-ins.** The 3D layer loads lazily; its boxes are reserved from the first paint and the books rise in when ready. Without WebGL a flat cover is shown instead, and everything still works.
4. **Quiet by default.** Nothing animates while the visitor is idle; the renderer sleeps when nothing is moving.
