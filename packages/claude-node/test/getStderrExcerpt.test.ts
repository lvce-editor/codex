import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getStderrExcerpt, maximumStderrExcerptCharacters } from '../src/parts/GetStderrExcerpt/GetStderrExcerpt.ts'

void test('returns short stderr trimmed', () => {
  assert.equal(getStderrExcerpt('  Invalid API key\n'), 'Invalid API key')
})

void test('returns an empty excerpt for empty stderr', () => {
  assert.equal(getStderrExcerpt('  \n'), '')
})

void test('keeps the end of long stderr and starts at a whole line', () => {
  const lines = Array.from({ length: 2000 }, (_, index) => `line ${index}`)
  const excerpt = getStderrExcerpt(lines.join('\n'))

  assert.ok(excerpt.length <= maximumStderrExcerptCharacters + 1)
  assert.ok(excerpt.startsWith('…\nline '))
  assert.ok(excerpt.endsWith('line 1999'))
})

void test('bounds 100 KB of stderr without a newline', () => {
  const excerpt = getStderrExcerpt('x'.repeat(100_000))

  assert.equal(excerpt, `…${'x'.repeat(maximumStderrExcerptCharacters)}`)
})
