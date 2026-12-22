import { expect, test } from '@jest/globals'
import { getEmphasisSpan } from '../src/parts/GetEmphasisSpan/GetEmphasisSpan.ts'

test('returns the italic and strike-through spans', () => {
  expect(getEmphasisSpan('*a*', 0)).toStrictEqual({ end: 3, inner: 'a', marker: '*' })
  expect(getEmphasisSpan('_a_ b', 0)).toStrictEqual({ end: 3, inner: 'a', marker: '_' })
  expect(getEmphasisSpan('~~a~~', 0)).toStrictEqual({ end: 5, inner: 'a', marker: '~~' })
})

test('starts only at a marker that is not inside a word', () => {
  expect(getEmphasisSpan('2*3*4', 1)).toBeUndefined()
  expect(getEmphasisSpan('snake_case_name', 5)).toBeUndefined()
  expect(getEmphasisSpan('(*a*)', 1)).toStrictEqual({ end: 4, inner: 'a', marker: '*' })
})

test('requires text just inside the markers and no doubled closing marker', () => {
  expect(getEmphasisSpan('* a*', 0)).toBeUndefined()
  expect(getEmphasisSpan('*a **', 0)).toBeUndefined()
  expect(getEmphasisSpan('**a', 0)).toBeUndefined()
  expect(getEmphasisSpan('~~~a~~', 0)).toBeUndefined()
})

test('does not close after whitespace or before a word character', () => {
  expect(getEmphasisSpan('*a *b', 0)).toBeUndefined()
  expect(getEmphasisSpan('*a*b', 0)).toBeUndefined()
  expect(getEmphasisSpan('~~a~~b', 0)).toStrictEqual({ end: 5, inner: 'a', marker: '~~' })
})

test('does not cross a line break', () => {
  expect(getEmphasisSpan('*a\nb*', 0)).toBeUndefined()
})
