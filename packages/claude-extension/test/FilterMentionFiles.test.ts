import { expect, test } from '@jest/globals'
import { filterMentionFiles } from '../src/parts/FilterMentionFiles/FilterMentionFiles.ts'

const files = ['README.md', 'src/math.js', 'src/utils/Mathematics.ts', 'docs/My Notes.md']

test('lists every file for an empty query, sorted by path', () => {
  expect(filterMentionFiles(files, '')).toStrictEqual(['README.md', 'docs/My Notes.md', 'src/math.js', 'src/utils/Mathematics.ts'])
})

test('sorts the files without regard to the order of the workspace', () => {
  expect(filterMentionFiles(['math.js', 'package.json', 'README.md'], '')).toStrictEqual(['README.md', 'math.js', 'package.json'])
  expect(filterMentionFiles(['package.json', 'math.js', 'README.md'], '')).toStrictEqual(['README.md', 'math.js', 'package.json'])
})

test('keeps the rank of the matches when they are sorted', () => {
  expect(filterMentionFiles(['src/math.js', 'math/index.js', 'math.js'], 'math')).toStrictEqual(['math.js', 'src/math.js', 'math/index.js'])
})

test('applies the limit after sorting', () => {
  const many = Array.from({ length: 80 }, (_, index) => `file-${String(79 - index).padStart(2, '0')}.txt`)
  expect(filterMentionFiles(many, '')[0]).toBe('file-00.txt')
  expect(filterMentionFiles(many, '')).toHaveLength(50)
})

test('keeps only the files that contain the query, ignoring case', () => {
  expect(filterMentionFiles(files, 'mat')).toStrictEqual(['src/math.js', 'src/utils/Mathematics.ts'])
  expect(filterMentionFiles(files, 'NOTES')).toStrictEqual(['docs/My Notes.md'])
})

test('lists files whose name starts with the query first, then paths that start with it', () => {
  expect(filterMentionFiles(['src/calc-math.js', 'math/index.js', 'math.js'], 'math')).toStrictEqual(['math.js', 'math/index.js', 'src/calc-math.js'])
})

test('returns no files when nothing matches', () => {
  expect(filterMentionFiles(files, 'zzz')).toStrictEqual([])
})

test('lists at most 50 files', () => {
  const many = Array.from({ length: 80 }, (_, index) => `file-${index}.txt`)
  expect(filterMentionFiles(many, '')).toHaveLength(50)
  expect(filterMentionFiles(many, 'file')).toHaveLength(50)
})
