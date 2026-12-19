import { expect, test } from '@jest/globals'
import { getToolDetail } from '../src/parts/GetToolDetail/GetToolDetail.ts'

test('shows the command of a Bash call with a description', () => {
  expect(getToolDetail('Bash', '{"command":"git status --short","description":"Count commits"}')).toBe('git status --short')
})

test('shows no detail for a Bash call without a description', () => {
  expect(getToolDetail('Bash', '{"command":"ls"}')).toBe('')
  expect(getToolDetail('Bash', '{"command":"ls","description":""}')).toBe('')
})

test('shows no detail for other tools and malformed input', () => {
  expect(getToolDetail('Read', '{"file_path":"/a.ts","description":"x"}')).toBe('')
  expect(getToolDetail('Bash', '{"description":"Run","command":')).toBe('')
  expect(getToolDetail('Bash', '')).toBe('')
})
