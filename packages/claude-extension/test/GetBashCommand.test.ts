import { expect, test } from '@jest/globals'
import { getBashCommand } from '../src/parts/GetBashCommand/GetBashCommand.ts'

test('returns the command of a Bash call with or without a description', () => {
  expect(getBashCommand('Bash', '{"command":"git status --short","description":"Count commits"}')).toBe('git status --short')
  expect(getBashCommand('Bash', '{"command":"ls"}')).toBe('ls')
})

test('returns the whole command without truncating it', () => {
  const command = `echo ${'a'.repeat(300)}`
  expect(getBashCommand('Bash', JSON.stringify({ command }))).toBe(command)
})

test('returns the command of streaming input once the value is complete', () => {
  expect(getBashCommand('Bash', '{"command":"npm test","description":"Ru')).toBe('npm test')
  expect(getBashCommand('Bash', '{"command":"npm te')).toBe('')
})

test('returns no command for other tools and input without one', () => {
  expect(getBashCommand('Read', '{"file_path":"/a.ts","command":"x"}')).toBe('')
  expect(getBashCommand('Bash', '{"description":"Run"}')).toBe('')
  expect(getBashCommand('Bash', '')).toBe('')
})
