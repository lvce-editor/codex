import { expect, test } from '@jest/globals'
import { filterMentionFiles } from '../src/parts/FilterMentionFiles/FilterMentionFiles.ts'

const files = ['README.md', 'src/math.js', 'src/utils/Mathematics.ts', 'docs/My Notes.md']

test('lists every file for an empty query', () => {
  expect(filterMentionFiles(files, '')).toEqual(files)
})

test('keeps only the files that contain the query, ignoring case', () => {
  expect(filterMentionFiles(files, 'mat')).toEqual(['src/math.js', 'src/utils/Mathematics.ts'])
  expect(filterMentionFiles(files, 'NOTES')).toEqual(['docs/My Notes.md'])
})

test('lists files whose name starts with the query first, then paths that start with it', () => {
  expect(filterMentionFiles(['src/calc-math.js', 'math/index.js', 'math.js'], 'math')).toEqual(['math.js', 'math/index.js', 'src/calc-math.js'])
})

test('returns no files when nothing matches', () => {
  expect(filterMentionFiles(files, 'zzz')).toEqual([])
})

test('lists at most 50 files', () => {
  const many = Array.from({ length: 80 }, (_, index) => `file-${index}.txt`)
  expect(filterMentionFiles(many, '')).toHaveLength(50)
  expect(filterMentionFiles(many, 'file')).toHaveLength(50)
})
