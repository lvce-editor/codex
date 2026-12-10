import { expect, test } from '@jest/globals'
import { getToolResultPreview } from '../src/parts/GetToolResultPreview/GetToolResultPreview.ts'
import { getToolSummary } from '../src/parts/GetToolSummary/GetToolSummary.ts'

const moreLinesRegex = /… 8 more line\(s\)$/

test('summarizes the main tool input', () => {
  expect(getToolSummary('{"command":"npm test","description":"Run"}')).toBe(
    'npm test',
  )
  expect(getToolSummary('{"file_path":"/src/a.ts","limit":10}')).toBe(
    '/src/a.ts',
  )
  expect(getToolSummary('{"other":"value"}')).toBe('value')
  expect(getToolSummary('{"command":')).toBe('')
  expect(getToolSummary('')).toBe('')
  expect(getToolSummary('{"command":"a\\nb"}')).toBe('a…')
})

test('shortens long tool results', () => {
  const result = Array.from({ length: 20 }, (_, index) => `line ${index}`)
  const preview = getToolResultPreview(result.join('\n'))

  expect(preview.split('\n')).toHaveLength(13)
  expect(preview).toMatch(moreLinesRegex)
  expect(getToolResultPreview('ok\n')).toBe('ok')
})
