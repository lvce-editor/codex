import { expect, test } from '@jest/globals'
import { getPartialInputString } from '../src/parts/GetPartialInputString/GetPartialInputString.ts'

test('reads a complete value of input that is still streaming', () => {
  expect(getPartialInputString('{"file_path": "/src/a.ts", "old_string": "con', 'file_path')).toBe('/src/a.ts')
})

test('decodes escaped characters', () => {
  expect(getPartialInputString(String.raw`{"file_path":"C:\\src\\\"a\".ts","old`, 'file_path')).toBe(String.raw`C:\src\"a".ts`)
})

test('gives an empty string while the value is incomplete', () => {
  expect(getPartialInputString('{"file_path":"/src/a', 'file_path')).toBe('')
  expect(getPartialInputString('{"file_pa', 'file_path')).toBe('')
  expect(getPartialInputString('', 'file_path')).toBe('')
})

test('ignores a value that is not a string', () => {
  expect(getPartialInputString('{"file_path": 12, "x": "y"', 'file_path')).toBe('')
})
