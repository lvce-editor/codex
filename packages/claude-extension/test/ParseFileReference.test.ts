import { expect, test } from '@jest/globals'
import { parseFileReference } from '../src/parts/ParseFileReference/ParseFileReference.ts'

test('parses a relative path without a line', () => {
  expect(parseFileReference('math.js')).toStrictEqual({ column: 0, line: 0, path: 'math.js' })
})

test('parses a GitHub style line anchor', () => {
  expect(parseFileReference('math.js#L3')).toStrictEqual({ column: 0, line: 3, path: 'math.js' })
})

test('parses a line anchor with a column', () => {
  expect(parseFileReference('src/a.ts#L12C5')).toStrictEqual({ column: 5, line: 12, path: 'src/a.ts' })
})

test('opens a line range at its first line', () => {
  expect(parseFileReference('src/a.ts#L12-L20')).toStrictEqual({ column: 0, line: 12, path: 'src/a.ts' })
  expect(parseFileReference('src/a.ts#L12-20')).toStrictEqual({ column: 0, line: 12, path: 'src/a.ts' })
})

test('parses a compiler style line suffix', () => {
  expect(parseFileReference('src/a.ts:12')).toStrictEqual({ column: 0, line: 12, path: 'src/a.ts' })
  expect(parseFileReference('math.js:3')).toStrictEqual({ column: 0, line: 3, path: 'math.js' })
  expect(parseFileReference('math.js:3:7')).toStrictEqual({ column: 7, line: 3, path: 'math.js' })
})

test('parses a compiler style line and column suffix', () => {
  expect(parseFileReference('src/a.ts:12:5')).toStrictEqual({ column: 5, line: 12, path: 'src/a.ts' })
})

test('opens a line range suffix at its first line', () => {
  expect(parseFileReference('src/a.ts:12-20')).toStrictEqual({ column: 0, line: 12, path: 'src/a.ts' })
})

test('parses an absolute path', () => {
  expect(parseFileReference('/home/a/src/a.ts:3')).toStrictEqual({ column: 0, line: 3, path: '/home/a/src/a.ts' })
})

test('parses a Windows path with a drive letter', () => {
  expect(parseFileReference('C:\\a\\b.ts:4:2')).toStrictEqual({ column: 2, line: 4, path: 'C:\\a\\b.ts' })
  expect(parseFileReference('C:/a/b.ts')).toStrictEqual({ column: 0, line: 0, path: 'C:/a/b.ts' })
})

test('parses a file uri with a line anchor', () => {
  expect(parseFileReference('file:///home/a/src/a.ts#L7')).toStrictEqual({ column: 0, line: 7, path: '/home/a/src/a.ts' })
  expect(parseFileReference('file:///C:/a/b%20c.ts')).toStrictEqual({ column: 0, line: 0, path: 'C:/a/b c.ts' })
})

test('decodes percent encoded characters of a link target', () => {
  expect(parseFileReference('my%20file.ts#L2')).toStrictEqual({ column: 0, line: 2, path: 'my file.ts' })
})

test('keeps a path with an invalid percent encoding', () => {
  expect(parseFileReference('a%zz.ts')).toStrictEqual({ column: 0, line: 0, path: 'a%zz.ts' })
})

test('opens a file with another fragment at the top', () => {
  expect(parseFileReference('README.md#usage')).toStrictEqual({ column: 0, line: 0, path: 'README.md' })
})

test('ignores a line of 0', () => {
  expect(parseFileReference('a.ts:0:5')).toStrictEqual({ column: 0, line: 0, path: 'a.ts' })
})

test('returns undefined for web links and other schemes', () => {
  expect(parseFileReference('https://example.com/a.ts')).toBeUndefined()
  expect(parseFileReference('mailto:a@b.c')).toBeUndefined()
  expect(parseFileReference('javascript:alert(1)')).toBeUndefined()
  expect(parseFileReference('//example.com/a.ts')).toBeUndefined()
})

test('returns undefined for an anchor within the page', () => {
  expect(parseFileReference('#usage')).toBeUndefined()
})

test('returns undefined for text with spaces and for empty text', () => {
  expect(parseFileReference('a b.ts')).toBeUndefined()
  expect(parseFileReference('')).toBeUndefined()
  expect(parseFileReference('  ')).toBeUndefined()
})

test('returns undefined for folders', () => {
  expect(parseFileReference('src/')).toBeUndefined()
  expect(parseFileReference('.')).toBeUndefined()
  expect(parseFileReference('src/..')).toBeUndefined()
  expect(parseFileReference(':12')).toBeUndefined()
})
