# Design system

Colour, space and motion live in `site/src/styles/tokens.css`; every typographic value lives in `type-tokens.css`. Light mode only.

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

## Reading environment

Article pages only (`body.essay`), and only from 69rem wide. Below that — including every phone — the page is the ordinary paper layout. The masthead is unchanged and stays on `--paper`; the room begins under it.

| Token | Value | Role |
| --- | --- | --- |
| `--read-surround` | `#a9ad98` | Muted olive field in the side margins. Solid. No grain. Dark enough to frame the page. |
| `--read-surface` | `#fcfbf7` | Bright warm ivory canvas. Cleaner than the site paper. Not pure white, not parchment. |
| `--read-canvas` | `52rem` | Canvas width (848px). It does not grow on a wider monitor; the olive does. |

The canvas runs from the masthead through the article ending (title, text, both image widths, more writing) and is at least as tall as the screen, so a short essay is a page rather than a card. No radius, shadow, or border. The colophon returns to `--paper`, the same surface as the masthead.

The text column is `--measure-essay` (40rem, about 71 characters of Sorts Mill Goudy at 22px). The open 1.9 leading carries that length, and the column fills the canvas instead of sitting in a wide empty margin. A column image is that measure. A wide image is the canvas minus 2rem each side (48rem): wider than the text, still inside the olive, never the viewport edge. Under 69rem, wide images keep the previous page inset; under 48rem they stay column-width.

## Typography

Two site voices, both self-hosted variable fonts (`@fontsource-variable`, latin subsets fetched by `unicode-range`). An article adds a third face, described below.

| Voice | Family | Job |
| --- | --- | --- |
| Display | **Fraunces** (`opsz` + `wght`) | Identity and editorial moments: the name, section/page titles, writing and book titles, the lede, big numerals, the footer address, lettering on generated book covers |
| Text | **Hanken Grotesk** (`wght`) | Everything functional: navigation, links, buttons, metadata, descriptions, authors, counts |

Why this pair: Fraunces has real personality at large sizes (its optical-size axis draws a high-contrast, quietly literary cut) and stays sturdy at 20–30 px, so one family covers hero and titles. Hanken Grotesk is a warm, open grotesque with a generous x-height — comfortable at 13–16 px and neutral enough to let the serif lead.

### Essay

A third voice, and only on a piece you are reading (the writing desk shares it, so the page you write is the page you read). Nothing else on the site uses it.

| Role | Family | Setting |
| --- | --- | --- |
| Article text | **Sorts Mill Goudy** regular, self-hosted, OFL | 22px, line-height 1.9 (41.8px), letter-spacing 0, `--ink-essay` `#3a3a3a`. Paragraphs and lists sit 1.5em apart. |
| Title, subtitle, image caption | **Sorts Mill Goudy** regular | The essay scale for title and subtitle (letter-spacing 0). Caption stays 13px, centered, `--ink-3`. |
| Date | **Sorts Mill Goudy** italic | 13px, the same 1.9 line (24.7px), letter-spacing 0, `--ink-essay`. |
| Share, way back, editor chrome | **Inter** | Unchanged. |

The family has one weight (400). Title, subtitle and headings use that real weight and the existing essay scale; size, not a synthesized bold, makes the hierarchy. `em` and quotes use the italic file at the body size. The face is declared for the latin subset and downloaded only when an article (or the desk) uses it.

Everything is in `styles/type-tokens.css` (values) and `styles/type.css` (roles); components only choose a role.

- **Weights** — `--w-regular` 400 · `--w-medium` 500 · `--w-semibold` 600 (cover author only). Large display is 400 (`--w-display`); titles are 500 (`--w-title`). Weight never goes below 400.
- **Scale** (fluid `clamp`, deliberately uneven, each role art-directed): `--fs-name` · `--fs-display` · `--fs-detail` · `--fs-section` · `--fs-feature` · `--fs-title` · `--fs-address` · `--fs-title-s` · `--fs-lede` · `--fs-body` 16 · `--fs-small` 15 · `--fs-meta` 13.
- **Leading** (`--lh-*`) opens as size drops: 0.92 name → 1.0–1.12 display/titles → 1.36 lede → 1.5–1.6 text.
- **Tracking** (`--ls-*`): the serif tightens as it grows (−0.035em name → −0.01em small titles); the sans stays natural (0) with meta opened a hair (+0.012em). No uppercase labels except lettering on book covers.
- **Measure**: `--measure` 34rem for descriptions and the focused book's words; `--measure-title` 38rem for the lead title. `--measure-essay` 40rem is the text of a piece. `--measure-page` 76rem (`tokens.css`) is the site header/footer frame (inset by `--pad`). A **wide** figure is the reading canvas minus 2rem a side from 69rem, the page minus `--fig-inset` below that, and column-width on phones. Balanced wrapping (`text-wrap: balance`) on every title, `pretty` on prose.
- **Roles**: `t-name`, `t-display`, `t-detail`, `t-section`, `t-feature` (lead writing, book in hand), `t-title`, `t-address` (footer email — same serif, a step under the section titles so it anchors the footer without outranking the page), `t-title-s`, `t-lede`, `t-small`, `t-meta`, `.count`, `.link`. Sans controls share the composite tokens `--text-ui` and `--text-meta`, so nav, buttons, back links, captions and authors cannot drift apart.
- **Hero**: the name, the one sentence, and the portrait. Nothing sits under the sentence — reach-me links live only in the footer, under the label Contact. The address is the whole link (`mailto:`); hover draws the same quiet ultramarine rule the rest of the site uses.
- **Rendering**: `font-optical-sizing: auto` (Fraunces redraws itself per size), kerning and `liga`/`calt` on, tabular figures in counts and dates, lining figures in year/count numerals.
- **Loading**: `fonts.css` declares metric-matched fallback faces (`Fraunces Fallback` over Georgia, `Hanken Fallback` over Arial, `Sorts Mill Goudy Fallback` over a Times-metric serif; size-adjust and ascent/descent overrides computed from the fonts' own metrics) so the swap never reflows the page.
- **Colour**: type is only ever `--ink` (primary), `--ink-2` (descriptions, secondary), `--ink-3` (meta, counts), `--blue` (interactive) — hierarchy comes from size, weight and spacing first, colour second.
- **Book covers** (`three/covers.js`) are set with the same two voices: Fraunces 520 for titles, Hanken Grotesk 600 tracked-open capitals for authors, like a printed jacket. Weights live as constants at the top of that file and mirror the tokens.

To retune the site's voice, change tokens only: swap a family (`--font-display` / `--font-text` + the import in `fonts.css`), or move a rung of the scale.

## Writings archive (`#/writings`)

The **header rail stays left-aligned on every route** and **scrolls with the page** (`position: relative` — not sticky). Spacing: `--pad` + `--chrome-nav-inset-start`, `--chrome-nav-pad-top`, and `--chrome-nav-pad-bottom`; never centered. Nav links use `--chrome-nav-link` (#007AFF) at regular weight and a large fluid `--chrome-nav-size` (about 22–28px); hover eases to semibold and `--chrome-nav-hover-scale` (transform, left origin — no rail reflow); no hairline under the header. The writings **feed** is a centered 40rem column (`writings-page.css`). On `#/writings` only, type switches to **Inter** with a fixed farza-matched spec: page title 72px / 700 / −3.8px tracking / `#001122`; row title 24px / 600 / −0.7px; date 16px / 500 / `#666666`. Feed rows center the title/date block vertically against each square thumb (~116–148px, 14px radius); list order unchanged. Hover uses **sibling recess** (`feed-recess.css`): the active row scales up slightly, others ease to a light blur + tiny scale-down on `--ease-settle` (same gesture as the old `rest.css` shelf). In dev, `WritingsPageToolbar` sits in the same full-width head row as `writings.`, with the title aligned to the feed column and Drafts / + Write flush to the right page edge (`var(--pad)`). In-content `home-link` rows keep site ultramarine (`--blue`).

**Readings archive** (`#/readings`, `readings-page.css`): centered `--rd-measure` (~52rem), same Inter headline (`readings.` 72px / 700) and row type as writings — `bk-title` matches article title (24px / 600), author line matches date (16px / 500 / `#666666`). Archive grid is **three books per row** (two on very narrow phones). **Book focus** reuses the same essay-ui stack via `--essay-ui-*` (`site-chrome.css`): title = writings page title, subtitle = feed title, author = feed date.

## Motion language

- One easing (`--ease`), three speeds: `--fast` (180 ms), `--slow` (520 ms), and the 580 ms focus flight. The flight itself uses a gentler curve (`cubic-bezier(0.22, 0.5, 0.2, 1)`) so a large scale reads as the same gesture as the move.
- Things **arrive once** (hero intro), **settle gently** (hover lifts), and **move between pages as the same object** (View Transitions, the focus flight).
- No idle animation anywhere. Under `prefers-reduced-motion` all motion is removed; the site is simply still.

## Shared UI (`src/ui/`)

`Arrow` (one stroke family, four directions) · `SectionHead` (title + count + the one door to a collection) · `PageHead` (archive title) · `Thumb` (reserved aspect box with graceful failure).

## Interaction states

**Hover tick** — moving between writings feed rows (`.wr-feed-item`) or readings archive books (`.book-grid > .slot`) plays a short dop tick (`lib/shelfTone.js`, `useHoverEntryTone`); skipped under `prefers-reduced-motion`; audio unlocks on first gesture.

Hover, focus and press are different per element and always precise: text links draw an ultramarine underline; writing rows tint their title; books lift and turn toward you. Focus is one language everywhere — a 2 px ultramarine ring.
