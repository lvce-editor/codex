import { expect, test } from '@jest/globals'
import { isPromptBlank } from '../src/parts/IsPromptBlank/IsPromptBlank.ts'

test('treats an empty prompt as blank', () => {
  expect(isPromptBlank('')).toBe(true)
})

test('treats spaces, tabs and newlines as blank', () => {
  expect(isPromptBlank(' '.repeat(3))).toBe(true)
  expect(isPromptBlank('\n\t \r\n')).toBe(true)
})

test('treats a prompt with text as not blank', () => {
  expect(isPromptBlank('a')).toBe(false)
  expect(isPromptBlank('  explain  ')).toBe(false)
})
