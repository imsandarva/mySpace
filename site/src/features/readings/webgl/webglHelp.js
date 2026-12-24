/* Chrome system settings — hardware acceleration (WebGL-off nudge on #/readings). */

export const WEBGL_SETTINGS_URL = 'chrome://settings/system'
export const webglNudgeLead = 'WebGL is currently disabled. Please enable it for a better experience.'

export function openWebglSystemSettings() { window.open(WEBGL_SETTINGS_URL, '_blank', 'noopener,noreferrer') }

export async function copyWebglSettingsUrl() {
  try {
    await navigator.clipboard.writeText(WEBGL_SETTINGS_URL)
    return true
  } catch {
    return false
  }
}