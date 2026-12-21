import { expect, test } from '@jest/globals'
import { numberEditHunk } from '../src/parts/NumberEditHunk/NumberEditHunk.ts'

test('numbers a removed and an added line from the same first line', () => {
  const hunk = {
    lines: [
      { text: 'const a = 1', type: 'removed' as const },
      { text: 'const a = 2', type: 'added' as const },
    ],
  }

  expect(numberEditHunk(hunk, { contextText: 'x', lineNumber: 2 })).toStrictEqual({
    lines: [
      { lineNumber: 1, text: 'x', type: 'context' },
      { lineNumber: 2, text: 'const a = 1', type: 'removed' },
      { lineNumber: 2, text: 'const a = 2', type: 'added' },
    ],
  })
})

test('numbers each added line after the first one', () => {
  const hunk = {
    lines: [
      { text: 'a', type: 'added' as const },
      { text: 'b', type: 'added' as const },
    ],
  }

  expect(numberEditHunk(hunk, { lineNumber: 5 }).lines).toStrictEqual([
    { lineNumber: 5, text: 'a', type: 'added' },
    { lineNumber: 6, text: 'b', type: 'added' },
  ])
})

test('a position without the text of the line above has no context line', () => {
  const hunk = { lines: [{ text: 'a', type: 'added' as const }] }

  expect(numberEditHunk(hunk, { lineNumber: 1 })).toStrictEqual({ lines: [{ lineNumber: 1, text: 'a', type: 'added' }] })
})
