import { expect, test } from '@jest/globals'
import { formatEntryTime } from '../src/parts/FormatEntryTime/FormatEntryTime.ts'

// Local times, so the tests pass in every time zone.
const decTenFifteenThirtyEight = new Date(2026, 11, 10, 15, 38).getTime()

test('formats the time of an entry in the locale', () => {
  const text = formatEntryTime(decTenFifteenThirtyEight, 'en-US')
  expect(text).toContain('3:38')
  expect(text).toContain('PM')
})

test('formats the time with the 24-hour clock of the locale', () => {
  expect(formatEntryTime(decTenFifteenThirtyEight, 'de-DE')).toBe('15:38')
})

test('returns an empty string for a missing or invalid time', () => {
  expect(formatEntryTime(undefined, 'en-US')).toBe('')
  expect(formatEntryTime(0, 'en-US')).toBe('')
  expect(formatEntryTime(-1, 'en-US')).toBe('')
  expect(formatEntryTime(NaN, 'en-US')).toBe('')
  expect(formatEntryTime(Infinity, 'en-US')).toBe('')
})

test('returns an empty string for a time outside the range of dates', () => {
  expect(formatEntryTime(Number.MAX_VALUE, 'en-US')).toBe('')
})

test('never shows Invalid Date', () => {
  expect(formatEntryTime(NaN)).not.toContain('Invalid')
})
