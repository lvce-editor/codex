import { expect, test } from '@jest/globals'
import { findTextLine } from '../src/parts/FindTextLine/FindTextLine.ts'

test('returns the 1-based line of the text', () => {
  const content = 'first\nsecond\nthird\n'
  expect(findTextLine(content, 'first')).toBe(1)
  expect(findTextLine(content, 'second')).toBe(2)
  expect(findTextLine(content, 'third\n')).toBe(3)
})

test('returns the line of the first occurrence', () => {
  expect(findTextLine('a\nx\nb\nx\n', 'x')).toBe(2)
})

test('counts lines of a CRLF file like an LF file', () => {
  expect(findTextLine('one\r\ntwo\r\nthree', 'three')).toBe(3)
})

test('finds text that spans several lines', () => {
  expect(findTextLine('a\nb\nc\nd', 'b\nc')).toBe(2)
})

test('returns 0 for empty text, a missing text and an empty file', () => {
  expect(findTextLine('a\nb', '')).toBe(0)
  expect(findTextLine('a\nb', 'z')).toBe(0)
  expect(findTextLine('', 'a')).toBe(0)
})
