import { expect, test } from '@jest/globals'
import { getToolResultSummary } from '../src/parts/GetToolResultSummary/GetToolResultSummary.ts'

test('shows the number of lines of the output', () => {
  expect(getToolResultSummary('a\nb\nc')).toBe('3 lines')
  expect(getToolResultSummary('a\nb')).toBe('2 lines')
})

test('uses the singular for one line', () => {
  expect(getToolResultSummary('only line')).toBe('1 line')
})

test('ignores trailing blank lines', () => {
  expect(getToolResultSummary('a\nb\n\n')).toBe('2 lines')
})

test('has no summary for empty or missing output', () => {
  expect(getToolResultSummary('')).toBe('')
  expect(getToolResultSummary('\n\n')).toBe('')
  expect(getToolResultSummary()).toBe('')
})

const escape = '\u{1B}'
const red = `${escape}[31m`
const reset = `${escape}[0m`

test('does not count ANSI sequences as text', () => {
  expect(getToolResultSummary(`${red}${reset}`)).toBe('')
  expect(getToolResultSummary(`${red}red${reset}\n`)).toBe('1 line')
})
