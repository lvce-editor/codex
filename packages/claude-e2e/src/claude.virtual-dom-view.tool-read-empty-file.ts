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

export const name = 'claude.virtual-dom-view.tool-read-empty-file'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: '/workspace/empty.txt' }),
      toolResultEvent('tool-1', ''),
      ...textEvents('The file is empty.', 'mock-message-2'),
      successResult('The file is empty.'),
    ],
  })

  await submitPrompt(Command, 'Read empty.txt')

  const tool = Locator('.ClaudeToolCall')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  const toolResult = tool.locator('.ClaudeToolResult')
  await expect(lineCount).toHaveText('0 lines')
  await expect(toolResult).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
