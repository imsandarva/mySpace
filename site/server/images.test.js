import assert from 'node:assert/strict'
import { rm } from 'fs/promises'
import test from 'node:test'
import sharp from 'sharp'
import { storeImage } from './images.js'
import { draftPath } from './paths.js'

const id = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'

test('the same picture is stored once and reused', async () => {
  const png = await sharp({ create: { width: 48, height: 32, channels: 3, background: '#88aacc' } }).png().toBuffer()
  try {
    const first = await storeImage(id, png)
    const second = await storeImage(id, png)
    assert.equal(first.src, second.src)
    assert.equal(first.srcset, second.srcset)
    assert.match(first.src, /^images\/[a-f0-9]{16}-(?:800|1600|2400)\.webp$/)
  } finally {
    await rm(draftPath(id), { recursive: true, force: true })
  }
})
