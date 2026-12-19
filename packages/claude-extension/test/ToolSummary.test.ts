import { expect, test } from '@jest/globals'
import { getToolSummary } from '../src/parts/GetToolSummary/GetToolSummary.ts'

test('summarizes the main tool input', () => {
  expect(getToolSummary('{"command":"npm test","description":"Run"}')).toBe('npm test')
  expect(getToolSummary('{"file_path":"/src/a.ts","limit":10}')).toBe('/src/a.ts')
  expect(getToolSummary('{"other":"value"}')).toBe('value')
  expect(getToolSummary('{"command":')).toBe('')
  expect(getToolSummary('')).toBe('')
  expect(getToolSummary('{"command":"a\\nb"}')).toBe('a…')
})
