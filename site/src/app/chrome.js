/* Routes that wear the unified white chrome (home-style nav, type, and layout). */

export const UNIFIED_CHROME = new Set(['home', 'readings', 'writings', 'write'])

export const hasUnifiedChrome = (route) => UNIFIED_CHROME.has(route.name)