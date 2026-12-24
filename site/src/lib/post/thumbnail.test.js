import assert from 'node:assert/strict'
import test from 'node:test'
import { toEntry } from './entry.js'
import { normalize } from './schema.js'
import { figureThumbSrc, resolveThumb } from './thumbnail.js'

const id = '12345678-1234-1234-1234-123456789abc'
const fig = (src, extra = {}) => ({ type: 'figure', attrs: { src, srcset: extra.srcset || '', width: 800, height: 600, alt: '', caption: '', layout: 'column' } })
const a = 'images/aaaaaaaaaaaaaaaa-1600.webp'
const b = 'images/bbbbbbbbbbbbbbbb-1600.webp'
const doc = (...nodes) => ({ type: 'doc', content: nodes.length ? nodes : [{ type: 'paragraph' }] })

test('the first figure is the thumbnail until the author says otherwise', () => {
  const post = normalize({ title: 'Note', doc: doc(fig(a), fig(b)) }, id)
  assert.equal(post.thumb, 'auto')
  assert.equal(resolveThumb(post).src, a)
  assert.equal(figureThumbSrc(post), a)
})

test('a chosen figure wins, and none means the piece has no thumbnail', () => {
  const chosen = normalize({ title: 'Note', thumb: b, doc: doc(fig(a), fig(b)) }, id)
  assert.equal(resolveThumb(chosen).src, b)
  const none = normalize({ title: 'Note', thumb: 'none', doc: doc(fig(a), fig(b)) }, id)
  assert.equal(resolveThumb(none), null)
  assert.equal(figureThumbSrc(none), '')
})

test('a pasted thumbnail overrides every figure, and clearing it restores the figure choice', () => {
  const preview = { src: 'images/preview.webp', width: 1200, height: 800 }
  const post = normalize({ title: 'Note', preview, thumb: b, doc: doc(fig(a), fig(b)) }, id)
  assert.equal(resolveThumb(post).src, 'images/preview.webp')
  assert.equal(figureThumbSrc(post), '')
  const cleared = normalize({ ...post, preview: null }, id)
  assert.equal(resolveThumb(cleared).src, b)
})

test('a thumbnail that is also an article figure keeps that figure’s srcset', () => {
  const srcset = 'images/aaaaaaaaaaaaaaaa-800.webp 800w, images/aaaaaaaaaaaaaaaa-1600.webp 1600w'
  const post = normalize({ title: 'Note', preview: { src: a, width: 1600, height: 900 }, doc: doc(fig(a, { srcset })) }, id)
  assert.equal(resolveThumb(post).src, a)
  assert.equal(resolveThumb(post).srcset, srcset)
})

test('a thumbnail can exist with no image in the article, and an article image can exist with no thumbnail', () => {
  const onlyThumb = normalize({ title: 'Note', preview: { src: 'images/preview.webp', width: 900, height: 600 }, doc: doc() }, id)
  assert.equal(resolveThumb(onlyThumb).src, 'images/preview.webp')
  const onlyBody = normalize({ title: 'Note', thumb: 'none', doc: doc(fig(a)) }, id)
  assert.equal(resolveThumb(onlyBody), null)
})

test('the writings list uses the resolved thumbnail, not merely the first figure', () => {
  const post = normalize({ title: 'Note', slug: 'note', thumb: b, doc: doc(fig(a, { srcset: 'images/aaaaaaaaaaaaaaaa-800.webp 800w' }), fig(b, { srcset: 'images/bbbbbbbbbbbbbbbb-800.webp 800w' })) }, id)
  post.slug = 'note'
  assert.equal(toEntry(post).thumb, 'writing/note/images/bbbbbbbbbbbbbbbb-800.webp')
  const bare = normalize({ title: 'Note', slug: 'note', thumb: 'none', doc: doc(fig(a)) }, id)
  bare.slug = 'note'
  assert.equal(toEntry(bare).thumb, undefined)
})

test('a missing figure choice falls back to the first remaining image', () => {
  const post = normalize({ title: 'Note', thumb: b, doc: doc(fig(a)) }, id)
  assert.equal(post.thumb, 'auto')
  assert.equal(resolveThumb(post).src, a)
})
