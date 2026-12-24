import { useState } from 'react'
import { WEBGL_SETTINGS_URL, copyWebglSettingsUrl } from './webglHelp'

export default function WebglNudgeCodeBox() {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    if (!(await copyWebglSettingsUrl())) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <p className="wgl-sheet-codebox" role="group" aria-label="Chrome settings URL">
      <code className="wgl-sheet-code">{WEBGL_SETTINGS_URL}</code>
      <button type="button" className="wgl-sheet-copy-btn" onClick={onCopy}>{copied ? 'Copied' : 'Copy'}</button>
    </p>
  )
}