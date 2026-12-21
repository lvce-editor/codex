import { expect, test } from '@jest/globals'
import { getMultiEditDiff } from '../src/parts/GetMultiEditDiff/GetMultiEditDiff.ts'

test('builds one hunk per edit with the total counts', () => {
  const input = JSON.stringify({
    edits: [
      { new_string: 'const b = 2', old_string: 'const b = 1' },
      { new_string: 'x\ny\nz', old_string: 'a\nb' },
    ],
    file_path: '/src/a.ts',
  })
  const diff = getMultiEditDiff(input)

  expect(diff.hunks).toHaveLength(2)
  expect(diff.hunks[0]).toStrictEqual({
    lines: [
      { text: 'const b = 1', type: 'removed' },
      { text: 'const b = 2', type: 'added' },
    ],
  })
  expect(diff.hunks[1]).toStrictEqual({
    lines: [
      { text: 'a', type: 'removed' },
      { text: 'b', type: 'removed' },
      { text: 'x', type: 'added' },
      { text: 'y', type: 'added' },
      { text: 'z', type: 'added' },
    ],
  })
  expect(diff.added).toBe(4)
  expect(diff.removed).toBe(3)
})

test('skips shared context lines around the change', () => {
  const input = JSON.stringify({
    edits: [{ new_string: 'one\nTWO\nthree', old_string: 'one\ntwo\nthree' }],
  })
  const diff = getMultiEditDiff(input)

  expect(diff.hunks).toStrictEqual([
    {
      lines: [
        { text: 'two', type: 'removed' },
        { text: 'TWO', type: 'added' },
      ],
    },
  ])
  expect(diff.added).toBe(1)
  expect(diff.removed).toBe(1)
})

test('treats an empty old string as an insertion', () => {
  const diff = getMultiEditDiff(JSON.stringify({ edits: [{ new_string: 'new line', old_string: '' }] }))

  expect(diff.hunks).toStrictEqual([{ lines: [{ text: 'new line', type: 'added' }] }])
  expect(diff.added).toBe(1)
  expect(diff.removed).toBe(0)
})

test('gives no hunks for an empty edits list', () => {
  expect(getMultiEditDiff(JSON.stringify({ edits: [], file_path: '/src/a.ts' }))).toStrictEqual({
    added: 0,
    hunks: [],
    removed: 0,
  })
})

test('ignores malformed edits and unchanged edits', () => {
  const input = JSON.stringify({
    edits: [null, 'text', { old_string: 'a' }, { new_string: 3, old_string: 'a' }, { new_string: 'same', old_string: 'same' }],
  })

  expect(getMultiEditDiff(input)).toStrictEqual({ added: 0, hunks: [], removed: 0 })
})

test('gives no hunks when the edits are missing or the input is incomplete', () => {
  expect(getMultiEditDiff(JSON.stringify({ file_path: '/src/a.ts' }))).toStrictEqual({ added: 0, hunks: [], removed: 0 })
  expect(getMultiEditDiff('{"edits":[{"old_string":"a"')).toStrictEqual({ added: 0, hunks: [], removed: 0 })
  expect(getMultiEditDiff('')).toStrictEqual({ added: 0, hunks: [], removed: 0 })
})
