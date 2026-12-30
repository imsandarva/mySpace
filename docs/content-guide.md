# Content guide

Everything the site shows comes from `site/src/data/`. Edit these files; no component needs to change.

## Books — `data/books.js`

```js
{ title: 'Shoe Dog: A Memoir by the Creator of Nike', author: 'Phil Knight', accent: 'clay' }
```

- Order matters: the book marked `current: true` is the focal point of the homepage composition; the rest follow in the order written (newest started first).
- `title` may include a subtitle after the **first colon** — the part before it is the cover/title ("Shoe Dog"), the part after it appears in the focused view.
- `accent` is the cover tone: `ink slate moss sage sand ochre terracotta clay burgundy plum` (colours are defined in `styles/tokens.css`).
- **Real cover art (optional):** add `cover: './assets/covers/shoe-dog.jpg'` (a file in `site/public/assets/covers/`). It is mapped onto the front board without distortion, and the spine/back take its average colour. Without it, a typographic cover is generated from the true title and author. Use a portrait image close to 0.68 : 1 (width : height) for the cleanest result.
- Nothing else is shown: no ratings, dates or notes are invented. (If you later add fields such as a note or a year, show them in `features/readings/focus/FocusDetails.jsx`.)

## Writings — `data/writings.js`

Each entry: `slug`, `title`, `subtitle`, `published` (ISO `YYYY-MM-DD`), `date` (display), `url` (Substack), optional `thumb`.
Array order does not matter. `lib/post/order.js` sorts every list by `published` (ISO `YYYY-MM-DD`), newest first; ties use slug.
Optional `thumb` is usually the Substack cover URL from the post’s `og:image`, using the same `substackcdn.com/image/fetch/…,f_auto,q_auto:good,fl_progressive:steep/…` pattern as existing entries.
Subtitles are tidied for display (sentence case, curly apostrophes, no trailing full stop) in `lib/writings.js`; the data stays as typed.

**Homepage.** The front page is greeting, voice, portrait, then the story stack (`data/homeStory.js`). `#/writings` is a single newest-first feed (square thumb, title, long month date); ordering rules above still apply. From that list, a local piece opens in the same visit (`#/writing/<slug>`). The public address of the piece remains `/writing/<slug>/`.

Pieces written in the editor are stored in `content/writing/<slug>/post.json`. The `published` field there is the date visitors see; optional `subtitle` appears under the title on the article page and on writings lists. Localhost shows it immediately. The live site shows it after Netlify’s build copies it into `site/dist`.

**Thumbnail.** Settings → Link preview is the share card: thumbnail (only if one is set), title, subtitle when present, and `sandarva.com.np`. Paste an image into the field there to set a thumbnail without putting a picture in the article. One in-article image can be used as the thumbnail (checked by default). With several images, each figure has a **Thumbnail** control; the first is chosen until you pick another, and clicking the chosen one again leaves the piece with no thumbnail. A pasted image overrides the figure choice. If that pasted picture is already in the article, the same stored file is reused. The writings list and the shared link both use this thumbnail; if there is none, neither shows a picture.

## Homepage curation — `data/home.js`

- `greeting`, `voice`, `role` — the headline block on `#/`.
Nav labels live in `data/siteNav.js` (shared by every page).

## Home story — `data/homeStory.js`

Array of paragraphs; each paragraph is an array of plain strings and `{ link, href, external? }` segments. Edit copy here without touching components.
- `shelf` — how many books appear beside the current one when the readings preview returns (uses up to six on desktop, four on phones).
- The archives always list everything.

## Identity — `data/identity.js`

Name, the one-line voice, the footer email (labeled Contact), and the "elsewhere" links. The hero does not repeat them.

## Homepage composition — `features/readings/collection/compositions.js`

One plan per width (`wide`, `narrow`). Each slot: `pick` (`'current'` or an index into the shelf), `x` (centre, % of stage), `w` (width, %), `y` (lift, rem), `yaw` / `pitch` (resting turn and tilt, radians). Keep one focal book, vary scale and turn, and leave room around every title.

## Assets — `site/public/assets/`

`hardcover.glb` (the book model), any `covers/…` images, and the site portrait — edit `feature_photo.webp` at the **repository root** (not under `public/`). After changing anything, run `npm run build` from `site/`.
