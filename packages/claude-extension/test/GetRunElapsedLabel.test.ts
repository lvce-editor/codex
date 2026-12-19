import { expect, test } from '@jest/globals'
import { getRunElapsedLabel } from '../src/parts/GetRunElapsedLabel/GetRunElapsedLabel.ts'

test('shows no elapsed time when the start time is unknown', () => {
  expect(getRunElapsedLabel(undefined, 10_000)).toBe('')
  expect(getRunElapsedLabel(0, 10_000)).toBe('')
  expect(getRunElapsedLabel(NaN, 10_000)).toBe('')
})

test('shows no elapsed time during the first two seconds', () => {
  expect(getRunElapsedLabel(10_000, 10_000)).toBe('')
  expect(getRunElapsedLabel(10_000, 11_999)).toBe('')
})

test('shows the elapsed seconds from two seconds on', () => {
  expect(getRunElapsedLabel(10_000, 12_000)).toBe('2s')
  expect(getRunElapsedLabel(10_000, 19_999)).toBe('9s')
  expect(getRunElapsedLabel(10_000, 75_000)).toBe('1m 5s')
})
