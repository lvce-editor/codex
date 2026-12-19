import { expect, test } from '@jest/globals'
import { getDiffLineType } from '../src/parts/GetDiffLineType/GetDiffLineType.ts'

test('classifies added and removed lines', () => {
  expect(getDiffLineType('+const a = 2')).toBe('added')
  expect(getDiffLineType('-const a = 1')).toBe('removed')
})

test('file and hunk headers are not changes', () => {
  expect(getDiffLineType('+++ b/file.ts')).toBe('header')
  expect(getDiffLineType('--- a/file.ts')).toBe('header')
  expect(getDiffLineType('@@ -1,2 +1,2 @@')).toBe('header')
})

test('a removed line that starts with -- is treated as a header, as in VS Code', () => {
  expect(getDiffLineType('--- ')).toBe('header')
  expect(getDiffLineType('--x')).toBe('removed')
})

test('context lines, empty lines and lines with a trailing carriage return', () => {
  expect(getDiffLineType(' unchanged')).toBe('context')
  expect(getDiffLineType('')).toBe('context')
  expect(getDiffLineType('+added\r')).toBe('added')
  expect(getDiffLineType('-removed\r')).toBe('removed')
  expect(getDiffLineType('\r')).toBe('context')
})
