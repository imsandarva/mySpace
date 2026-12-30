import assert from 'node:assert/strict'
import test from 'node:test'
import { matchRoute } from './routes.js'

test('a local piece is its own writings route', () => {
  const route = matchRoute('writing/life-of-an-idea')
  assert.equal(route.name, 'writing')
  assert.equal(route.section, 'writings')
  assert.equal(route.params.slug, 'life-of-an-idea')
})

test('the writings list is not treated as a piece', () => {
  assert.equal(matchRoute('writings').name, 'writings')
})
