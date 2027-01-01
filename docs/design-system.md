# Design system

Colour, space and motion live in `site/src/styles/tokens.css`; every typographic value lives in `type-tokens.css`. Light mode only.

**Viewport:** home, writings, article reading (`#/writing/…`), and the readings archive (`#/readings`) are fluid on phones; other routes use the 1280px canvas until they get mobile layouts — see [viewport.md](viewport.md).

## Colour

| Token | Use |
| --- | --- |
| `--paper` `#f8f5ef`, `--paper-deep` `#f0ebe1` | Page surface; the Readings band |
| `--ink` `#12162b`, `--ink-2`, `--ink-3` | Blue-black text, secondary, meta (all AA on paper) |
| `--blue` `#2a3db3` | Ultramarine — what you can act on (links, focus ring, hover) |
| `--marigold` `#e9892a` | What is alive — the "currently reading" dot. Never used for text |
| `--rule`, `--rule-strong` | Hairlines |

Book-cloth tones (`[data-tone='…']`: ink, slate, moss, sage, sand, ochre, terracotta, clay, burgundy, plum) are defined **once, in CSS**.
The 3D layer reads them from there (`three/tones.js`), as does the flat fallback cover, so one edit recolours both.
`data/books.js` picks a tone per book via `accent`.

## Article pages (`body.essay`)

Static reading pages share the **unified chrome** (`html.is-unified`): lowercase site rail, white field, no footer colophon. Layout matches [farza.com](https://farza.com) posts — centered **600px** stack (`--art-measure` in `article.css`), title, optional subtitle, date, hero banner, Inter body. On phones (`is-route-writing`, `article-mobile.css`), the route is fluid (`width=device-width`): the headline scales, but **body prose keeps the desktop Inter 18px / 36px lh spec** from `article.css`; only column width, hero cap, nav spacing, and touch targets change — desktop pixels for the reading column are unchanged.

| Role | Spec |
| --- | --- |
| Title (`.article-title`) | Inter 700, 72px / 86.4px, −3.8px, `#001122`, centered |
| Subtitle (`.article-dek`) | Inter 500, fluid 18–22px / 1.47, −0.018em, `#666666`, ~33rem measure, centered; only when set in the editor |
| Date (`.article-date`) | Inter 400, 14px / 16.8px, −0.2px, `#999999`, centered |
| Body (`.article-body`) | Inter 400, 18px / 36px, 0 tracking, `#333333`; `em` / `strong` same size and line-height (400 italic / 700) |
| Lists | Disc / decimal markers in body colour; nested lists step to circle, square, lower-alpha, lower-roman |
| Hero | First in-content figure, 10px radius, cover. A share thumbnail is not shown here |
| Links in body | `#0099ff`, no underline |
| Dev Edit | Fixed top-right (`var(--pad)` from screen edge) on article pages when the dev server renders with `edit: true` |
| Ending | More writings + way back; same Inter scale as the writings feed |

The write desk (`#/write`) is the same page: unified rail, white field, identical title/date/hero/body (subtitle is not shown while writing — edit it in Settings). Publish and settings sit on the right edge. The first figure is marked `is-hero` so crop, caption, and spacing match the published banner. Wide figures are visual-only — the column is always the art measure.

## Typography

Two site voices, both self-hosted variable fonts (`@fontsource-variable`, latin subsets fetched by `unicode-range`). An article adds a third face, described below.

| Voice | Family | Job |
| --- | --- | --- |
| Display | **Fraunces** (`opsz` + `wght`) | Identity and editorial moments: the name, section/page titles, writing and book titles, the lede, big numerals, the footer address, lettering on generated book covers |
| Text | **Hanken Grotesk** (`wght`) | Everything functional: navigation, links, buttons, metadata, descriptions, authors, counts |

Why this pair: Fraunces has real personality at large sizes (its optical-size axis draws a high-contrast, quietly literary cut) and stays sturdy at 20–30 px, so one family covers hero and titles. Hanken Grotesk is a warm, open grotesque with a generous x-height — comfortable at 13–16 px and neutral enough to let the serif lead.

### Articles & archive Inter stack

Writings feed, readings archive, book focus, and **article pages** share **Inter** (`--font-essay-ui` / `--essay-ui-*` in `site-chrome.css`). Article typography tokens live in `styles/article.css` (`--art-*`). Site marketing pages keep Fraunces + Hanken Grotesk.

Everything else is in `styles/type-tokens.css` (values) and `styles/type.css` (roles); components only choose a role.

- **Weights** — `--w-regular` 400 · `--w-medium` 500 · `--w-semibold` 600 (cover author only). Large display is 400 (`--w-display`); titles are 500 (`--w-title`). Weight never goes below 400.
- **Scale** (fluid `clamp`, deliberately uneven, each role art-directed): `--fs-name` · `--fs-display` · `--fs-detail` · `--fs-section` · `--fs-feature` · `--fs-title` · `--fs-address` · `--fs-title-s` · `--fs-lede` · `--fs-body` 16 · `--fs-small` 15 · `--fs-meta` 13.
- **Leading** (`--lh-*`) opens as size drops: 0.92 name → 1.0–1.12 display/titles → 1.36 lede → 1.5–1.6 text.
- **Tracking** (`--ls-*`): the serif tightens as it grows (−0.035em name → −0.01em small titles); the sans stays natural (0) with meta opened a hair (+0.012em). No uppercase labels except lettering on book covers.
- **Measure**: `--measure` 34rem for descriptions and the focused book's words; `--measure-title` 38rem for the lead title. `--measure-essay` 40rem is the text of a piece. `--measure-page` 76rem (`tokens.css`) is the site header/footer frame (inset by `--pad`). A **wide** figure is the reading canvas minus 2rem a side from 69rem, the page minus `--fig-inset` below that, and column-width on phones. Balanced wrapping (`text-wrap: balance`) on every title, `pretty` on prose.
- **Roles**: `t-name`, `t-display`, `t-detail`, `t-section`, `t-feature` (lead writing, book in hand), `t-title`, `t-address` (footer email — same serif, a step under the section titles so it anchors the footer without outranking the page), `t-title-s`, `t-lede`, `t-small`, `t-meta`, `.count`, `.link`. Sans controls share the composite tokens `--text-ui` and `--text-meta`, so nav, buttons, back links, captions and authors cannot drift apart.
- **Hero** (`hero.css`): Inter only on the masthead — greeting 50px / 700 / 60px lh / −2.1px / `#111111`; voice + story 20px / 500 / 30px lh / −0.7px / `#888888`. Portrait and story stack below; reach-me links stay in the footer (`mailto:` + Contact). Phones (`home-mobile.css`, ≤899px) change layout only: centered column with equal `--pad`, symmetric poster bleed; type tokens stay the desktop values from `hero.css`.
- **Rendering**: `font-optical-sizing: auto` (Fraunces redraws itself per size), kerning and `liga`/`calt` on, tabular figures in counts and dates, lining figures in year/count numerals.
- **Loading**: `fonts.css` declares metric-matched fallback faces (`Fraunces Fallback` over Georgia, `Hanken Fallback` over Arial, `Sorts Mill Goudy Fallback` over a Times-metric serif; size-adjust and ascent/descent overrides computed from the fonts' own metrics) so the swap never reflows the page.
- **Colour**: type is only ever `--ink` (primary), `--ink-2` (descriptions, secondary), `--ink-3` (meta, counts), `--blue` (interactive) — hierarchy comes from size, weight and spacing first, colour second.
- **Book covers** (`three/covers.js`) are set with the same two voices: Fraunces 520 for titles, Hanken Grotesk 600 tracked-open capitals for authors, like a printed jacket. Weights live as constants at the top of that file and mirror the tokens.

To retune the site's voice, change tokens only: swap a family (`--font-display` / `--font-text` + the import in `fonts.css`), or move a rung of the scale.

## Writings archive (`#/writings`)

The **header rail stays left-aligned on every route** and **scrolls with the page** (`position: relative` — not sticky). Spacing: `--pad` + `--chrome-nav-inset-start`, `--chrome-nav-pad-top`, and `--chrome-nav-pad-bottom`; never centered. Nav links use `--chrome-nav-link` (#007AFF) at regular weight and a large fluid `--chrome-nav-size` (about 22–28px); hover eases to semibold and `--chrome-nav-hover-scale` (transform, left origin — no rail reflow); no hairline under the header. The writings **feed** is a centered 40rem column (`writings-page.css`). On `#/writings` only, type switches to **Inter** with a fixed farza-matched spec: page title 72px / 700 / −3.8px tracking / `#001122`; row title 24px / 600 / −0.7px; date 16px / 500 / `#666666`. Feed rows center the title/date block vertically against each square thumb (~116–148px, 14px radius); list order unchanged. On phones (`archive-mobile.css` + `writings-mobile.css`, ≤899px) the page title scales like `readings.` (fluid clamp, not 72px); feed rows keep the 24px / 16px spec and thumb + copy grid, with layout-only inset and safe-area tweaks. Hover uses **sibling recess** (`feed-recess.css`): the active row scales up slightly, others ease to a light blur + tiny scale-down on `--ease-settle` (same gesture as the old `rest.css` shelf). In dev, `WritingsPageToolbar` sits in the same full-width head row as `writings.`, with the title aligned to the feed column and Drafts / + Write flush to the right page edge (`var(--pad)`). In-content `home-link` rows keep site ultramarine (`--blue`).

**Readings archive** (`#/readings`, `readings-page.css`): centered `--rd-measure` (~52rem), same Inter headline (`readings.` 72px / 700) and row type as writings — `bk-title` matches article title (24px / 600), author line matches date (16px / 500 / `#666666`). Archive grid is **three books per row** on desktop. On phones (`readings-mobile.css`, ≤899px), the route is fluid: headline and captions scale, the grid is **two columns** with roomier gaps, and the focus sheet stacks cover above copy with scaled type. **Book focus** reuses the same essay-ui stack via `--essay-ui-*` (`site-chrome.css`): title = writings page title, subtitle = feed title, author = feed date.

## Motion language

- One easing (`--ease`), three speeds: `--fast` (180 ms), `--slow` (520 ms), and the 580 ms focus flight. The flight itself uses a gentler curve (`cubic-bezier(0.22, 0.5, 0.2, 1)`) so a large scale reads as the same gesture as the move.
- Things **arrive once** (hero intro), **settle gently** (hover lifts), and **move between pages as the same object** (View Transitions, the focus flight).
- On a full homepage load or refresh, dark stipple dots appear across the whole page (including behind the nav band), travel into the hands field, and form the two reaching hands. On phones the scatter is immediate with the first paint; desktop keeps a short fade-in before the gather. Returning home through the in-app nav does not replay that gather; the hands are already formed. Move through them to scatter the dots; press and hold to let the fingertips touch — the point of contact then opens into a portrait (details in [touch-journey.md](touch-journey.md)). Under reduced motion the hands appear already formed. The canvas pauses while the tab is hidden. Nav stays on top and tappable. On phones, once the portrait has settled, the canvas is pinned into the poster so scrolling stays locked to the page.
- Elsewhere, no idle animation. Under `prefers-reduced-motion` remaining motion is removed; those pages are simply still.

## Shared UI (`src/ui/`)

`Arrow` (one stroke family, four directions) · `SectionHead` (title + count + the one door to a collection) · `PageHead` (archive title) · `Thumb` (reserved aspect box with graceful failure).

## Interaction states

**Hover tick** — moving between writings feed rows (`.wr-feed-item`) or readings archive books (`.book-grid > .slot`) plays a short dop tick (`lib/shelfTone.js`, `useHoverEntryTone`); skipped under `prefers-reduced-motion`; audio unlocks on first gesture.

Hover, focus and press are different per element and always precise: text links draw an ultramarine underline; writing rows tint their title; books lift and turn toward you. Focus is one language everywhere — a 2 px ultramarine ring.
