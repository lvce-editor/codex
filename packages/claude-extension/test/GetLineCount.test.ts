import { expect, test } from '@jest/globals'
import { getLineCount } from '../src/parts/GetLineCount/GetLineCount.ts'

test('counts an empty text as one line', () => {
  expect(getLineCount('')).toBe(1)
})

test('counts a text without line breaks as one line', () => {
  expect(getLineCount('Fix the bug in main.ts')).toBe(1)
})

test('counts each line break as a new line', () => {
  expect(getLineCount('First line\nSecond line\nThird line')).toBe(3)
})

test('counts a trailing line break as an empty last line', () => {
  expect(getLineCount('First line\n')).toBe(2)
})

test('counts empty lines', () => {
  expect(getLineCount('\n'.repeat(3))).toBe(4)
})
