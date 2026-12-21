import { expect, test } from '@jest/globals'
import { getTitleMatchRanges } from '../src/parts/GetTitleMatchRanges/GetTitleMatchRanges.ts'

test('returns no ranges for a blank filter or a title without the filter', () => {
  expect(getTitleMatchRanges('Fix flaky login', '')).toStrictEqual([])
  expect(getTitleMatchRanges('Fix flaky login', ' '.repeat(3))).toStrictEqual([])
  expect(getTitleMatchRanges('Fix flaky login', 'zzz')).toStrictEqual([])
  expect(getTitleMatchRanges('', 'a')).toStrictEqual([])
})

test('returns the range of the filter ignoring case and the spaces around it', () => {
  expect(getTitleMatchRanges('Fix flaky login', ' LOGIN ')).toStrictEqual([{ end: 15, start: 10 }])
})

test('returns every occurrence without overlapping them', () => {
  expect(getTitleMatchRanges('aaaa', 'aa')).toStrictEqual([
    { end: 2, start: 0 },
    { end: 4, start: 2 },
  ])
  expect(getTitleMatchRanges('Login, LOGIN and login', 'login')).toStrictEqual([
    { end: 5, start: 0 },
    { end: 12, start: 7 },
    { end: 22, start: 17 },
  ])
})

test('takes the filter literally, so regular expression characters match themselves', () => {
  expect(getTitleMatchRanges('Fix (flaky) .* tests', '(')).toStrictEqual([{ end: 5, start: 4 }])
  expect(getTitleMatchRanges('Fix (flaky) .* tests', '.*')).toStrictEqual([{ end: 14, start: 12 }])
  expect(getTitleMatchRanges('Fix (flaky) .* tests', 'a.*')).toStrictEqual([])
  expect(getTitleMatchRanges('C:\\temp', '\\')).toStrictEqual([{ end: 3, start: 2 }])
})
