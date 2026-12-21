import { expect, test } from '@jest/globals'
import { getCodeBlockCopyName } from '../src/parts/GetCodeBlockCopyName/GetCodeBlockCopyName.ts'
import { parseCodeBlockCopyName } from '../src/parts/ParseCodeBlockCopyName/ParseCodeBlockCopyName.ts'

test('a copy name is read back to its entry, block and code block', () => {
  const name = getCodeBlockCopyName('entry-1', 3, 2)
  expect(name).toBe('copyCodeBlock:entry-1:3:2')
  expect(parseCodeBlockCopyName(name)).toStrictEqual({ blockIndex: 3, codeIndex: 2, entryId: 'entry-1' })
})

test('an entry id that contains colons is read correctly', () => {
  expect(parseCodeBlockCopyName(getCodeBlockCopyName('a:b:c', 0, 10))).toStrictEqual({ blockIndex: 0, codeIndex: 10, entryId: 'a:b:c' })
})

test('other names and malformed names are not read', () => {
  expect(parseCodeBlockCopyName('copyResponse:entry-1')).toBeUndefined()
  expect(parseCodeBlockCopyName('copyCodeBlock:')).toBeUndefined()
  expect(parseCodeBlockCopyName('copyCodeBlock:entry-1:2')).toBeUndefined()
  expect(parseCodeBlockCopyName('copyCodeBlock::1:2')).toBeUndefined()
  expect(parseCodeBlockCopyName('copyCodeBlock:entry-1:x:2')).toBeUndefined()
  expect(parseCodeBlockCopyName('copyCodeBlock:entry-1:1:-2')).toBeUndefined()
})
