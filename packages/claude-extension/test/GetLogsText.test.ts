import { expect, test } from '@jest/globals'
import { getLogsText, noLogsMessage } from '../src/parts/GetLogsText/GetLogsText.ts'

test('shows the stderr of the Claude CLI as it is', () => {
  expect(getLogsText('Invalid API key\nClaude Code process exited with code 1.\n')).toBe('Invalid API key\nClaude Code process exited with code 1.\n')
})

test('says that there are no logs yet', () => {
  expect(getLogsText('')).toBe(noLogsMessage)
  expect(getLogsText(' \n')).toBe(noLogsMessage)
})
