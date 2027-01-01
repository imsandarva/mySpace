import { useState } from 'react'

const seen = new Set()

const remember = (src, img) => { if (img?.complete && img.naturalWidth) seen.add(src) }

/* Image in a reserved box: no layout shift while loading, and a quiet tone block if the image fails.
   A source that already painted this visit remounts eager+sync so phones do not flash empty thumbs. */
export default function Thumb({ src, ratio = '3 / 2', priority = false, className = '' }) {
  const [failed, setFailed] = useState(false)
  const warm = priority || seen.has(src)

  return (
    <span className={`thumb ${className}`} style={{ '--ratio': ratio }}>
      {!failed && (
        <img
          src={src}
          alt=""
          loading={warm ? 'eager' : 'lazy'}
          decoding={warm ? 'sync' : 'async'}
          ref={(el) => remember(src, el)}
          onLoad={(e) => remember(src, e.currentTarget)}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  )
}
