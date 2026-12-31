/* Full-page gather: transparent header so dots can read across the whole screen; nav stays above the canvas. */
const CLS = 'is-touch-overlay'

export const setTouchOverlay = (on) => document.documentElement.classList.toggle(CLS, on)