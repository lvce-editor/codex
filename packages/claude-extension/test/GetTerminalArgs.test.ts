import { expect, test } from '@jest/globals'
import { getTerminalArgs } from '../src/parts/GetTerminalArgs/GetTerminalArgs.ts'

test('resumes the session of the chat in the terminal', () => {
  expect(getTerminalArgs('session-1')).toStrictEqual(['--resume', 'session-1'])
})

test('starts a new session in the terminal before the first prompt', () => {
  expect(getTerminalArgs('')).toStrictEqual([])
})
