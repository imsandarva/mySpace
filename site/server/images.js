import { createHash } from 'crypto'
import { access, mkdir, readdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import { fail } from '../src/lib/post/schema.js'
import { IMAGE_RE, draftPath, inside } from './paths.js'

/* Phone photos carry GPS in EXIF. `rotate()` applies the orientation, and writing a new WebP without
   `withMetadata()` drops the rest, including location. Do not add `withMetadata()`. */

const MAX_PIXELS = 40_000_000
const exists = async (p) => { try { await access(p); return true } catch { return false } }
const stampOf = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 16)

const sniff = (buf) => {
  if (buf.length > 2 && buf[0] === 0xff && buf[1] === 0xd8) return 'jpeg'
  if (buf.length > 8 && buf.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png'
  if (buf.length > 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp'
  if (buf.length > 6 && buf.subarray(0, 3).toString() === 'GIF') return 'gif'
  if (buf.length > 12 && buf.subarray(4, 8).toString() === 'ftyp') return 'avif'
  return ''
}

const pipeline = (buffer) => sharp(buffer, { failOn: 'none', animated: false, limitInputPixels: MAX_PIXELS }).rotate()

const sized = (buffer, width) => pipeline(buffer).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true })

/* Largest first. 2400 covers a wide figure on a retina screen (the page frame is 76rem). Stop once a step would not be smaller. */
const LADDER = [2400, 1600, 800]

const renditions = async (buffer) => {
  const made = []
  let cap = Infinity
  for (const target of LADDER) {
    if (cap <= target) break
    const out = await sized(buffer, target)
    if (out.info.width >= cap) break
    made.push({ target, data: out.data, width: out.info.width, height: out.info.height })
    cap = out.info.width
  }
  return made
}

const attrsOf = async (dir, stamp) => {
  const parts = []
  let largest = null
  for (const target of [800, 1600, 2400]) {
    const name = `${stamp}-${target}.webp`
    if (!IMAGE_RE.test(name) || !await exists(path.join(dir, name))) continue
    const meta = await sharp(path.join(dir, name)).metadata()
    parts.push(`images/${name} ${meta.width}w`)
    if (!largest || meta.width > largest.width) largest = { src: `images/${name}`, width: meta.width, height: meta.height }
  }
  return largest ? { ...largest, srcset: parts.join(', ') } : null
}

/* Same picture, same files. New uploads are named by the hash of the largest WebP; older random names are reused when the bytes match. */
const findStamp = async (dir, hash, largest) => {
  if (await attrsOf(dir, hash)) return hash
  let names = []
  try { names = await readdir(dir) } catch { return '' }
  const stamps = [...new Set(names.map((name) => name.match(/^([a-f0-9]{16})-/)?.[1]).filter(Boolean))]
  for (const stamp of stamps) {
    const found = await attrsOf(dir, stamp)
    if (!found) continue
    const buf = await readFile(path.join(dir, path.basename(found.src)))
    if (buf.length === largest.length && stampOf(buf) === hash) return stamp
  }
  return ''
}

/* One stored picture per unique image. Article figures and thumbnails share these files. */
export const storeImage = async (id, buffer) => {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw fail(400, 'That image was empty.')
  if (!sniff(buffer)) throw fail(400, 'Use a JPEG, PNG, WebP, or GIF.')
  const dir = inside(draftPath(id), 'images')
  await mkdir(dir, { recursive: true })
  try {
    const made = await renditions(buffer)
    if (!made.length) throw fail(400, 'That image could not be read.')
    const largest = made[0]
    const hash = stampOf(largest.data)
    const reused = await findStamp(dir, hash, largest.data)
    if (reused) return attrsOf(dir, reused)
    for (const file of made) {
      const name = `${hash}-${file.target}.webp`
      if (!IMAGE_RE.test(name)) throw fail(500, 'Could not name that image.')
      await writeFile(path.join(dir, name), file.data)
    }
    return attrsOf(dir, hash)
  } catch (err) {
    if (err.status) throw err
    throw fail(400, 'That image could not be read.')
  }
}
