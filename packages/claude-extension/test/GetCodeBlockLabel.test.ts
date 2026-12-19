import { expect, test } from '@jest/globals'
import { getCodeBlockLabel } from '../src/parts/GetCodeBlockLabel/GetCodeBlockLabel.ts'

test('known languages have a readable label', () => {
  expect(getCodeBlockLabel('ts')).toBe('TypeScript')
  expect(getCodeBlockLabel('typescript')).toBe('TypeScript')
  expect(getCodeBlockLabel('js')).toBe('JavaScript')
  expect(getCodeBlockLabel('py')).toBe('Python')
  expect(getCodeBlockLabel('bash')).toBe('Shell')
  expect(getCodeBlockLabel('sh')).toBe('Shell')
  expect(getCodeBlockLabel('json')).toBe('JSON')
  expect(getCodeBlockLabel('diff')).toBe('Diff')
})

test('the language is matched without regard to case', () => {
  expect(getCodeBlockLabel('TS')).toBe('TypeScript')
})

test('an unknown language is shown as written', () => {
  expect(getCodeBlockLabel('cobol')).toBe('cobol')
})

test('a block without a language has no label', () => {
  expect(getCodeBlockLabel('')).toBe('')
  expect(getCodeBlockLabel('  ')).toBe('')
})
