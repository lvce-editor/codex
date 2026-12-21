import { expect, test } from '@jest/globals'
import { getEditPosition } from '../src/parts/GetEditPosition/GetEditPosition.ts'

test('gives the line of the old string and the line above it', () => {
  expect(getEditPosition('a\nb\nc', 'b', 'b2')).toStrictEqual({ contextText: 'a', lineNumber: 2 })
})

test('an old string at the first line has no context line', () => {
  expect(getEditPosition('x\ny', 'x', 'x2')).toStrictEqual({ lineNumber: 1 })
})

test('skips the lines that old and new string share at their start', () => {
  const fileText = 'import a\nexport const add = 1\nz'
  const newString = 'export const add = 1\nexport const multiply = 2'

  expect(getEditPosition(fileText, 'export const add = 1', newString)).toStrictEqual({
    contextText: 'export const add = 1',
    lineNumber: 3,
  })
})

test('an old string that occurs more than once has no position', () => {
  expect(getEditPosition('a = 1\nb\na = 1', 'a = 1', 'a = 2')).toBeUndefined()
})

test('an old string that does not occur has no position', () => {
  expect(getEditPosition('a\nb', 'c', 'd')).toBeUndefined()
})

test('an empty old string has no position', () => {
  expect(getEditPosition('a\nb', '', 'd')).toBeUndefined()
})
