# Architecture

## Layers

```
main.jsx ─ App.jsx                      composition only
  app/        routing, shell (header/footer), scroll policy
  features/   one folder per product area (home, writings, readings, pin)
  ui/         small shared components (Arrow, SectionHead, PageHead, Thumb)
  hooks/      generic hooks (useMedia, useNearViewport)
  lib/        pure helpers and derived data (books, writings, text, links, viewTransition)
  data/       the content itself (books, writings, identity, home curation)
  styles/     tokens → base → type → layout → chrome → feature stylesheets
```

Rules: a layer may import from layers below it, never above. `data/` imports nothing; `lib/` derives from `data/`;
features compose `ui/`, `hooks/` and `lib/`.

## Routing (`src/app/`)

- `routes.js` — the route table (regex per route). Unknown paths fall back to home. Opening a book is **not** a route: it is a state of the page it was opened from.
- `useRoute.js` — keeps route state in sync with `location.hash`. Every change runs inside a native **View Transition** (`lib/viewTransition.js`), skipped under reduced motion.
- `scroll.js` — scroll policy: home resumes where you left it; every other page starts at the top.
- `views.js` — route name → page component. Adding a page = one row in `routes.js` + one line here.
- `Shell.jsx` — skip link, `SiteHeader`, `<main>`; sets `document.title` and `is-unified` on `<html>` for home, readings, and writings (`app/chrome.js`). (`SiteFooter.jsx` remains unused until contact is designed back in.)
- `siteNav.js` + `features/chrome/SiteNav.jsx` — one lowercase nav rail site-wide.

## Features

| Folder | Responsibility |
| --- | --- |
| `features/home` | `HomePage`, `Hero` (lead → portrait → story), `HomeLead`, `HomePortrait`, `HomeStory`, `HomeNav`, `HomeLink`; copy in `data/home.js`, paragraphs in `data/homeStory.js` |
| `features/writings` | Preview (lead + rows), archive feed (`WritingFeed`, `WritingFeedItem`), `WritingsPageToolbar` (dev), legacy `WritingItem` for home preview |
| `features/readings` | The 3D collection — see [reading-collection.md](reading-collection.md); `webgl/` — flat-mode nudge sheet on the archive |
| `features/pin` | Hidden Pinterest widget comparison (`#/pin`), outside the shell |

## Writing desk

Dev only (`#/write`, `#/drafts`) — these routes are not in the production bundle. A piece is JSON (`lib/post/schema.js`); `lib/post/markup.js` renders it to the reading page, and the editor wears that same CSS.

A figure is one block (image, alt, caption, layout). `layout` is `column` (the text measure) or `wide`. From 69rem, the article is a reading room (see [design-system.md](design-system.md#reading-environment)): a wide figure is the ivory canvas minus 2rem a side (48rem), not the viewport. Below that, wide breaks out of the column with `--fig-inset` (about 17–28px per side); under 48rem it stays column-width. The writer toggles **Full width** on the figure toolbar (press again for column). Upload keeps three WebP widths — 800, 1600, 2400 — and the browser fetches the one the layout actually shows. The desk itself is not the reading room; it still wears the shared article type on the full page.

Writings lists (home preview, archive, drafts) show a second line only when `subtitle` is set — body text is never substituted.

## Styles

Plain CSS, split by responsibility, imported in order from `styles/index.css`:
`fonts` (faces + metric fallbacks) → `tokens` (colour, space, motion) → `type-tokens` (every typographic value) → `base` → `type` (typographic roles) → `layout` → `chrome` (header/footer) → `hero` → `writings` → `readings` (collection, slots, archive) → `focus` → `motion` → `pin`.
Fonts are self-hosted. `@fontsource-variable/fraunces` (display serif) and `@fontsource-variable/hanken-grotesk` (text sans) are the site, and they letter the generated book covers. An article adds `@fontsource/sorts-mill-goudy` (regular and italic) for its text and its date; that face is not used anywhere else. See [design-system.md](design-system.md#typography).

## Build

Vite builds into `site/dist` (`emptyOutDir: true`, `base: './'`). `netlify.toml` runs that build on every push and publishes `site/dist`.
`scripts/sync-feature-photo.mjs` runs before dev and production builds: it copies `feature_photo.webp` from the repo root into `site/public/` so the hero and default Open Graph image share one file and one URL (`./feature_photo.webp`). `src/data/featurePhoto.js` is the only place that names that path in code.
The essays in `content/writing` are read while the build runs: the homepage list is baked into the script, and each essay page is written by `scripts/prerender-writings.mjs`. A date change in `post.json` reaches the live site only through that build. Localhost reads the same files directly, so it updates before Netlify does.
`three` is split into its own `three-*.js` chunk and is only requested after the page is idle.
