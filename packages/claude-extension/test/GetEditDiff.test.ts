import { expect, test } from '@jest/globals'
import { getEditDiff } from '../src/parts/GetEditDiff/GetEditDiff.ts'

test('builds one removed and one added line for a single line edit', () => {
  const diff = getEditDiff(JSON.stringify({ file_path: '/src/a.ts', new_string: 'const a = 2', old_string: 'const a = 1' }))

  expect(diff).toStrictEqual({
    added: 1,
    hunks: [
      {
        lines: [
          { text: 'const a = 1', type: 'removed' },
          { text: 'const a = 2', type: 'added' },
        ],
      },
    ],
    removed: 1,
    replaceAll: false,
  })
})

test('counts the lines of a multi-line edit', () => {
  const diff = getEditDiff(JSON.stringify({ new_string: 'a\nb\nc\nd\ne', old_string: 'x\ny\nz' }))

  expect(diff?.removed).toBe(3)
  expect(diff?.added).toBe(5)
  expect(diff?.hunks).toHaveLength(1)
})

test('shows a change in indentation only as a changed line', () => {
  const diff = getEditDiff(JSON.stringify({ new_string: 'if (a) {\n    return 1\n}', old_string: 'if (a) {\n  return 1\n}' }))

  expect(diff?.hunks).toStrictEqual([
    {
      lines: [
        { text: '  return 1', type: 'removed' },
        { text: '    return 1', type: 'added' },
      ],
    },
  ])
})

test('reports replace_all', () => {
  expect(getEditDiff(JSON.stringify({ new_string: 'b', old_string: 'a', replace_all: true }))?.replaceAll).toBe(true)
  expect(getEditDiff(JSON.stringify({ new_string: 'b', old_string: 'a', replace_all: 'yes' }))?.replaceAll).toBe(false)
})

test('gives no hunks when old and new string are equal', () => {
  expect(getEditDiff(JSON.stringify({ new_string: 'a', old_string: 'a' }))).toStrictEqual({ added: 0, hunks: [], removed: 0, replaceAll: false })
})

test('gives no diff for streaming or malformed input', () => {
  expect(getEditDiff('')).toBeUndefined()
  expect(getEditDiff('{"file_path":"/src/a.ts","old_string":"con')).toBeUndefined()
  expect(getEditDiff(JSON.stringify({ file_path: '/src/a.ts', old_string: 'a' }))).toBeUndefined()
  expect(getEditDiff(JSON.stringify({ new_string: 1, old_string: 'a' }))).toBeUndefined()
})
