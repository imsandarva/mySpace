/* Viewport policy. A page is either fluid (built for any width) or still the 1280px desktop canvas.
   Pages move from canvas to fluid one at a time: designing a page for phones = adding its route name here. */

export const LAYOUT_VIEWPORT_WIDTH = 1280
export const VIEWPORT_META = `width=${LAYOUT_VIEWPORT_WIDTH}`          // the desktop canvas (also used by the static writing shells)
export const FLUID_VIEWPORT_META = 'width=device-width, initial-scale=1'

/* Route names that lay out at the device's own width. Every other route is a desktop canvas that pinch-zooms. */
export const FLUID_ROUTES = new Set(['home', 'writings', 'writing', 'readings'])

export const isFluid = (route) => FLUID_ROUTES.has(route.name)
