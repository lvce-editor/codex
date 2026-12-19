import { expect, test } from '@jest/globals'
import { getQuoteText } from '../src/parts/GetQuoteText/GetQuoteText.ts'

test('removes the marker and one optional space', () => {
  expect(getQuoteText('> quote')).toBe('quote')
  expect(getQuoteText('>quote')).toBe('quote')
  expect(getQuoteText('  > indented')).toBe('indented')
})

test('keeps the inner marker of a nested quote', () => {
  expect(getQuoteText('>> nested')).toBe('> nested')
})

test('returns an empty line for a bare marker', () => {
  expect(getQuoteText('>')).toBe('')
})

test('returns undefined for a line that is not quoted', () => {
  expect(getQuoteText('a > b')).toBeUndefined()
  expect(getQuoteText('text')).toBeUndefined()
})
