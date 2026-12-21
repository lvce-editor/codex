import { expect, test } from '@jest/globals'
import { getToolFileTarget } from '../src/parts/GetToolFileTarget/GetToolFileTarget.ts'

test('returns the file of a Read card at the top of the file', () => {
  expect(getToolFileTarget('Read', '{"file_path":"/home/a/math.js"}')).toStrictEqual({
    line: 0,
    path: '/home/a/math.js',
    searchText: '',
  })
})

test('a Read card starts at its offset', () => {
  expect(getToolFileTarget('Read', '{"file_path":"src/a.js","offset":12,"limit":5}')).toStrictEqual({
    line: 12,
    path: 'src/a.js',
    searchText: '',
  })
})

test('ignores an offset that is not a positive whole number', () => {
  expect(getToolFileTarget('Read', '{"file_path":"a.js","offset":0}')?.line).toBe(0)
  expect(getToolFileTarget('Read', '{"file_path":"a.js","offset":-3}')?.line).toBe(0)
  expect(getToolFileTarget('Read', '{"file_path":"a.js","offset":1.5}')?.line).toBe(0)
  expect(getToolFileTarget('Read', '{"file_path":"a.js","offset":"4"}')?.line).toBe(0)
})

test('an Edit card points at its new text', () => {
  expect(getToolFileTarget('Edit', '{"file_path":"/a.js","old_string":"a - b","new_string":"a + b"}')).toStrictEqual({
    line: 0,
    path: '/a.js',
    searchText: 'a + b',
  })
})

test('a MultiEdit card points at the new text of its first edit', () => {
  const input = '{"file_path":"/a.js","edits":[{"old_string":"x","new_string":"y"},{"old_string":"p","new_string":"q"}]}'
  expect(getToolFileTarget('MultiEdit', input)).toStrictEqual({ line: 0, path: '/a.js', searchText: 'y' })
  expect(getToolFileTarget('MultiEdit', '{"file_path":"/a.js","edits":[]}')?.searchText).toBe('')
  expect(getToolFileTarget('MultiEdit', '{"file_path":"/a.js","edits":"oops"}')?.searchText).toBe('')
})

test('a Write card opens the file at the top', () => {
  expect(getToolFileTarget('Write', '{"file_path":"/a.js","content":"x"}')).toStrictEqual({ line: 0, path: '/a.js', searchText: '' })
})

test('returns undefined for other tools', () => {
  expect(getToolFileTarget('Bash', '{"command":"ls","file_path":"/a.js"}')).toBeUndefined()
  expect(getToolFileTarget('NotebookEdit', '{"notebook_path":"/a.ipynb"}')).toBeUndefined()
  expect(getToolFileTarget('Grep', '{"pattern":"x","path":"/a"}')).toBeUndefined()
})

test('returns undefined when there is no file path yet', () => {
  expect(getToolFileTarget('Read', '')).toBeUndefined()
  expect(getToolFileTarget('Read', '{}')).toBeUndefined()
  expect(getToolFileTarget('Read', '{"file_path":""}')).toBeUndefined()
  expect(getToolFileTarget('Edit', '{"file_path":"/a.js","new_st')).toBeUndefined()
})

test('returns undefined for malformed input', () => {
  expect(getToolFileTarget('Read', 'not json')).toBeUndefined()
  expect(getToolFileTarget('Read', '["/a.js"]')).toBeUndefined()
  expect(getToolFileTarget('Read', '{"file_path":42}')).toBeUndefined()
})
