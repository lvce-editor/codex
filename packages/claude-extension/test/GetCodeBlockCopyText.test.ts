import { expect, test } from '@jest/globals'
import { getCodeBlockCopyText } from '../src/parts/GetCodeBlockCopyText/GetCodeBlockCopyText.ts'

test('the copy text joins the source lines with newlines and has no fences', () => {
  expect(getCodeBlockCopyText(['const a = 1', 'const b = 2'])).toBe('const a = 1\nconst b = 2')
})

test('empty lines at the end of a block are not copied', () => {
  expect(getCodeBlockCopyText(['a', '', ''])).toBe('a')
  expect(getCodeBlockCopyText(['', 'a'])).toBe('\na')
})

test('leading and inner empty lines and trailing spaces are kept', () => {
  expect(getCodeBlockCopyText(['', 'a', '', 'b  '])).toBe('\na\n\nb  ')
})

test('an empty block copies an empty text', () => {
  expect(getCodeBlockCopyText([])).toBe('')
  expect(getCodeBlockCopyText([''])).toBe('')
})
