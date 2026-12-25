/* Packed Creation-of-Adam stipple: 5 bytes per dot — x, y (16-bit / 32), radius (/ 60). */

export const HAND_SPLIT_X = 866

export function decodeHands(buffer) {
  const bin = new Uint8Array(buffer)
  const N = bin.length / 5
  const hx = new Float32Array(N), hy = new Float32Array(N), hr = new Float32Array(N)
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (let i = 0; i < N; i++) {
    const j = i * 5
    const x = (bin[j] + bin[j + 1] * 256) / 32
    const y = (bin[j + 2] + bin[j + 3] * 256) / 32
    hx[i] = x; hy[i] = y; hr[i] = bin[j + 4] / 60
    if (x < minX) minX = x; if (x > maxX) maxX = x
    if (y < minY) minY = y; if (y > maxY) maxY = y
  }
  return { N, hx, hy, hr, minX, minY, maxX, maxY, spanX: maxX - minX, spanY: maxY - minY, midX: (minX + maxX) / 2, midY: (minY + maxY) / 2 }
}
