/* Chrome system settings — hardware acceleration (WebGL-off nudge on #/readings). */

export const webglNudgeLead = 'WebGL is currently disabled. Please enable it for a better experience.'
export const webglNudgeHint = 'Turn on “Use graphics acceleration when available”.'

const CHROME_SYSTEM = 'chrome://settings/system'

export function openWebglSystemSettings() { window.location.assign(CHROME_SYSTEM) }