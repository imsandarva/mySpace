/* Where to send someone who wants hardware acceleration / WebGL back on — best-effort by browser. */

export const webglNudgeMessage = 'WebGL is currently disabled. Please enable it for a better experience.'

export function webglHelpUrl() {
  const ua = navigator.userAgent
  if (/Edg\//i.test(ua)) return 'https://support.microsoft.com/en-us/microsoft-edge'
  if (/Firefox\//i.test(ua)) return 'https://support.mozilla.org/kb/performance-settings-firefox'
  if (/Chrome\//i.test(ua)) return 'https://support.google.com/chrome/answer/1220892'
  if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) return 'https://support.apple.com/guide/safari/ibrw1074/mac'
  return 'https://get.webgl.org/troubleshooting/'
}

export function openWebglHelp() { window.open(webglHelpUrl(), '_blank', 'noopener,noreferrer') }