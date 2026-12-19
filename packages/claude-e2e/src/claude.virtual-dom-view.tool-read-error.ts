import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-read-error'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: '/missing.ts' }),
      toolResultEvent('tool-1', 'File does not exist.', true),
      ...textEvents('The file is missing.', 'mock-message-2'),
      successResult('The file is missing.'),
    ],
  })

  await submitPrompt(Command, 'Read missing.ts')

  const tool = Locator('.ClaudeToolCall')
  const toolResult = tool.locator('.ClaudeToolResult')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  await expect(toolResult).toHaveText('File does not exist.')
  await expect(lineCount).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotFailure')
}
