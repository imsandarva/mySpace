/* One portrait for the hero, link previews, and anywhere else the site needs a default image.
   The file you edit lives at the repository root; the build copies it into the public site. */

export const FEATURE_PHOTO_FILE = 'feature_photo.webp'

/** Relative URL from a page at the site root (works with Vite `base: './'`). */
export const featurePhotoHref = (base = './') => `${base}${FEATURE_PHOTO_FILE}`

/** Path segment passed to `site.url` when building absolute share URLs. */
export const featurePhotoSitePath = FEATURE_PHOTO_FILE