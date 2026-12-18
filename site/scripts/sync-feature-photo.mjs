import { access, copyFile, stat } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = path.resolve(here, '../../feature_photo.webp')
const dest = path.resolve(here, '../public/feature_photo.webp')

const needsCopy = async () => {
  try {
    const [a, b] = await Promise.all([stat(source), stat(dest)])
    return a.mtimeMs !== b.mtimeMs || a.size !== b.size
  } catch { return true }
}

await access(source).catch(() => { throw new Error(`Missing ${source} — add feature_photo.webp at the repository root.`) })
if (await needsCopy()) {
  await copyFile(source, dest)
  console.log('Synced feature_photo.webp → site/public/')
}