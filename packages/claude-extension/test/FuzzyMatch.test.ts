import { expect, test } from '@jest/globals'
import { fuzzyMatch } from '../src/parts/FuzzyMatch/FuzzyMatch.ts'

test('matches a prefix of the text', () => {
  expect(fuzzyMatch('model', 'mo')).toStrictEqual({ ranges: [{ end: 2, start: 0 }], score: 7 })
})

test('matches the characters of the query in order, not next to each other', () => {
  expect(fuzzyMatch('remote-control', 'rmc')).toStrictEqual({
    ranges: [
      { end: 1, start: 0 },
      { end: 3, start: 2 },
      { end: 8, start: 7 },
    ],
    score: 4,
  })
})

test('ignores the case of the text and of the query', () => {
  expect(fuzzyMatch('Switch model', 'MO')).toStrictEqual(fuzzyMatch('Switch model', 'mo'))
  expect(fuzzyMatch('switchModel', 'mo')?.ranges).toStrictEqual([{ end: 8, start: 6 }])
})

test('scores a match at the start of a word above one inside a word', () => {
  const atWordStart = fuzzyMatch('Switch model', 'mo')
  const inWord = fuzzyMatch('remote', 'mo')
  expect(atWordStart && inWord && atWordStart.score).toBeGreaterThan(inWord?.score ?? 0)
})

test('scores consecutive characters above scattered ones', () => {
  const consecutive = fuzzyMatch('compact', 'pac')
  const scattered = fuzzyMatch('pine apple cake', 'pac')
  expect(consecutive?.score ?? 0).toBeGreaterThan(scattered?.score ?? 0)
})

test('does not match when the query characters are missing or out of order', () => {
  expect(fuzzyMatch('model', 'zz')).toBeUndefined()
  expect(fuzzyMatch('model', 'lm')).toBeUndefined()
  expect(fuzzyMatch('model', 'modes')).toBeUndefined()
})

test('does not match a scattered query in a long label', () => {
  // The characters are in order, but the gaps between them outweigh the bonuses.
  expect(fuzzyMatch('Mention file from this project', 'tmp')).toBeUndefined()
  expect(fuzzyMatch('Resume session', 'mo')).toBeUndefined()
})

test('takes the query literally, so special characters are not patterns', () => {
  expect(fuzzyMatch('compact', '(')).toBeUndefined()
  expect(fuzzyMatch('compact', '.*')).toBeUndefined()
  expect(fuzzyMatch('a(b)', '(b')).toStrictEqual({ ranges: [{ end: 3, start: 1 }], score: 4 })
})

test('merges consecutive matches into one range, preferring the best word over an earlier scattered one', () => {
  // The leftmost "m" is in "import", but "memory" matches all characters in a row.
  expect(fuzzyMatch('import-memory', 'mem')?.ranges).toStrictEqual([{ end: 10, start: 7 }])
})

test('does not match an empty query', () => {
  expect(fuzzyMatch('model', '')).toBeUndefined()
})
