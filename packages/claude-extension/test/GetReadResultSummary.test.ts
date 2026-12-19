import { expect, test } from '@jest/globals'
import { getReadResultSummary } from '../src/parts/GetReadResultSummary/GetReadResultSummary.ts'

const numbered = (count: number, start = 1): string =>
  Array.from({ length: count }, (_, index) => `${start + index}\tline ${start + index}`).join('\n')

test('shows the number of lines of a plain read', () => {
  expect(getReadResultSummary('{"file_path":"/a.txt"}', numbered(40))).toBe('40 lines')
  expect(getReadResultSummary('{"file_path":"/a.txt"}', numbered(1))).toBe('1 line')
})

test('ignores a trailing newline in the result', () => {
  expect(getReadResultSummary('{"file_path":"/a.txt"}', `${numbered(2)}\n`)).toBe('2 lines')
})

test('shows the range of lines when offset and limit are given', () => {
  expect(getReadResultSummary('{"file_path":"/a.txt","offset":10,"limit":20}', numbered(20, 10))).toBe('lines 10–29')
})

test('limits the range to the lines the result contains', () => {
  expect(getReadResultSummary('{"file_path":"/a.txt","offset":10,"limit":20}', numbered(5, 10))).toBe('lines 10–14')
  expect(getReadResultSummary('{"file_path":"/a.txt","limit":3}', numbered(40))).toBe('lines 1–3')
})

test('shows the range from offset when there is no limit', () => {
  expect(getReadResultSummary('{"file_path":"/a.txt","offset":7}', numbered(4, 7))).toBe('lines 7–10')
  expect(getReadResultSummary('{"file_path":"/a.txt","offset":7}', numbered(1, 7))).toBe('line 7')
})

test('shows zero lines for an empty result', () => {
  expect(getReadResultSummary('{"file_path":"/a.txt"}', '')).toBe('0 lines')
  expect(getReadResultSummary('{"file_path":"/a.txt"}', '\n')).toBe('0 lines')
  expect(getReadResultSummary('{"file_path":"/a.txt","offset":10,"limit":20}', '')).toBe('0 lines')
})

test('does not count a system reminder as a line', () => {
  const reminder = '<system-reminder>Warning: the file exists but the contents are empty.</system-reminder>'
  expect(getReadResultSummary('{"file_path":"/a.txt"}', reminder)).toBe('0 lines')
  expect(getReadResultSummary('{"file_path":"/a.txt"}', `${numbered(3)}\n${reminder}`)).toBe('3 lines')
})

test('falls back to a plain line count for malformed or streaming input', () => {
  expect(getReadResultSummary('{"file_path":', numbered(2))).toBe('2 lines')
  expect(getReadResultSummary('', numbered(2))).toBe('2 lines')
  expect(getReadResultSummary('{"file_path":"/a.txt","offset":"10","limit":-1}', numbered(2))).toBe('2 lines')
})
