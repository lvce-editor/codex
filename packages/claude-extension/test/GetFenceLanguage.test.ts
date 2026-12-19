import { expect, test } from '@jest/globals'
import { getFenceLanguage } from '../src/parts/GetFenceLanguage/GetFenceLanguage.ts'

test('returns the lowercased first word of the info string', () => {
  expect(getFenceLanguage('```diff')).toBe('diff')
  expect(getFenceLanguage('```DIFF')).toBe('diff')
  expect(getFenceLanguage('```diff title="x"')).toBe('diff')
  expect(getFenceLanguage('~~~diff')).toBe('diff')
  expect(getFenceLanguage('  ```js')).toBe('js')
})

test('returns an empty string without a language', () => {
  expect(getFenceLanguage('```')).toBe('')
  expect(getFenceLanguage('~~~   ')).toBe('')
})
