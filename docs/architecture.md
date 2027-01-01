# Architecture

## Layers

```
main.jsx ─ App.jsx                      composition only
  app/        routing, shell (header/footer), scroll policy
  features/   one folder per product area (home, writings, readings, pin)
  ui/         small shared components (Arrow, SectionHead, PageHead, Thumb)
  hooks/      generic hooks (useMedia, useNearViewport)
  lib/        pure helpers and derived data (books, writings, text, links, viewTransition)
  data/       the content itself (books, writings, identity, home curation, viewport)
  styles/     tokens → base → type → layout → chrome → feature stylesheets
```

Rules: a layer may import from layers below it, never above. `data/` imports nothing; `lib/` derives from `data/`;
features compose `ui/`, `hooks/` and `lib/`.

## Routing (`src/app/`)

- `routes.js` — the route table (regex per route). Unknown paths fall back to home. Opening a book is **not** a route: it is a state of the page it was opened from. Opening a local piece **is** a route (`#/writing/<slug>`), so the visit stays in the same document.
- `useRoute.js` — keeps route state in sync with `location.hash`. Every change runs inside a native **View Transition** (`lib/viewTransition.js`), skipped under reduced motion. Clicking **home**, **writings**, or a local article only changes the hash; it does not reload the document. An article body is fetched when that route opens (`lib/post/loadPiece.js`), not on the first homepage load. Opening **readings** waits only if the 3D covers are not already warm.
- `useReadingsPrefetch.js` — after the first page is idle, and as soon as a readings link is hovered, focused, or pressed, warms the 3D collection so `#/readings` can open with its books already in place.
- `scroll.js` — scroll policy: home and the writings list resume where you left them; an article starts at the top.
- `views.js` — route name → page component. Adding a page = one row in `routes.js` + one line here. `#/writings` and `#/writing/<slug>` share `WritingsStage`, so returning from a piece does not remount the list.
- `Shell.jsx` — skip link, `SiteHeader`, `<main>`; sets `document.title` and, before paint, `is-unified` on `<html>` for home, readings, writings, a piece, and the write desk (`app/chrome.js`). On `#/write` and `#/writing/<slug>`, `body.essay` is set so the desk and the reading page share article spacing. (`SiteFooter.jsx` remains unused until contact is designed back in.)
- `siteNav.js` + `features/chrome/SiteNav.jsx` — one lowercase nav rail site-wide.

## Features

| Folder | Responsibility |
| --- | --- |
| `features/home` | `HomePage`, `Hero` (lead → portrait → stipple hands → story), `HomeLead`, `HomePortrait`, `HomeStory`, `HomeLink`, `touch/` (full-page WebGL2 stipple: gathers into the two reaching hands, and their touch opens into a portrait. On phones the finished portrait is then pinned into the poster block so it can scroll with the page — see [touch-journey.md](touch-journey.md)); copy in `data/home.js`, paragraphs in `data/homeStory.js` |
| `features/writings` | Preview (lead + rows), archive feed (`WritingFeed`, `WritingFeedItem`), `WritingsStage` (keeps the list mounted while a piece is open), in-visit reading page (`ArticlePage`), `WritingsPageToolbar` (dev), legacy `WritingItem` for home preview |
| `features/readings` | The 3D collection — see [reading-collection.md](reading-collection.md); `webgl/` — flat-mode nudge sheet on the archive |
| `features/pin` | Hidden Pinterest widget comparison (`#/pin`), outside the shell |

## Writing desk

Dev only (`#/write`, `#/drafts`) — these routes are not in the production bundle. A piece is JSON (`lib/post/schema.js`); `lib/post/markup.js` renders it to the reading page. The desk wears the same unified rail, white field, and `article.css` stack (title, date, first-figure hero, body). Author controls (save state, settings, publish) sit on the right edge; subtitle is edited in Settings and appears on the reading page (title → subtitle → date) when set.

Bulleted and numbered lists are TipTap `bulletList` / `orderedList` nodes. Each Enter starts the next item; Enter on an empty item leaves the list. `base.css` hides list markers site-wide, so `article.css` restores discs and decimals on `.prose` lists for both the desk and the reading page.

A figure is one block (image, alt, caption, layout). The **first figure** in a piece is promoted to the farza-style hero banner on the reading page (`lib/post/heroFigure.js` + `renderHeroFigure` in `markup.js`), **including its caption**. The article hero and the share/list thumbnail are separate: `lib/post/thumbnail.js` resolves the thumbnail (pasted `preview` image, else a chosen figure, else the first figure, else none). Choosing an in-article image as the thumbnail points at that same file. Upload keeps three WebP widths — 800, 1600, 2400 — named by content hash, so pasting the same picture again reuses the stored files. Share tags use the thumbnail itself. `layout` (`column` / `wide`) remains in the editor; on the published page all figures share the 600px art column. Static HTML is composed in `server/page.js` with the same unified nav as the SPA (`server/navHtml.js`).

Writings lists (home preview, archive, drafts) show a second line only when `subtitle` is set — body text is never substituted.

## Styles

Plain CSS, split by responsibility, imported in order from `styles/index.css`:
`fonts` (faces + metric fallbacks) → `tokens` (colour, space, motion) → `type-tokens` (every typographic value) → `base` → `type` (typographic roles) → `layout` → `chrome` (header/footer) → `hero` → `touch` → `writings` → `readings` (collection, slots, archive) → `focus` → `motion` → `pin`.
Fonts are self-hosted. `@fontsource-variable/fraunces` (display serif) and `@fontsource-variable/hanken-grotesk` (text sans) are the site; `@fontsource-variable/inter` covers articles and unified archive chrome. See [design-system.md](design-system.md#typography).

## Build

Vite builds into `site/dist` (`emptyOutDir: true`, `base: './'`). `netlify.toml` runs that build on every push and publishes `site/dist`.
`scripts/sync-feature-photo.mjs` runs before dev and production builds: it copies `feature_photo.webp` from the repo root into `site/public/` so the homepage hero uses one file and one URL (`./feature_photo.webp`). `src/data/featurePhoto.js` is the only place that names that path in code. Article share cards use the piece thumbnail; they do not fall back to the portrait.
The essays in `content/writing` are read while the build runs: the homepage list is baked into the script, and each essay page is written by `scripts/prerender-writings.mjs`. That prerender still publishes `/writing/<slug>/` as a full HTML page, with share tags, so a first visit or a shared link does not wait on JavaScript. The same build also copies `post.json` beside that page. After the visitor is already in the site, opening or closing a piece stays in the current document: the list keeps its real `/writing/<slug>/` href, a plain click is handled in-page, and only that piece’s JSON is requested. A manual refresh still loads the current files from the network. A date change in `post.json` reaches the live site only through that build. Localhost reads the same files directly, so it updates before Netlify does.
`three` is split into its own `three-*.js` chunk and is requested after the page is idle (or immediately on a readings visit, hover, or press), not as part of the first homepage load.
