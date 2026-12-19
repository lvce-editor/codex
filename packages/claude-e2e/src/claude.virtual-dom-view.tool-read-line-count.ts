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

export const name = 'claude.virtual-dom-view.tool-read-line-count'

const numberedLines = Array.from({ length: 40 }, (_, index) => `${index + 1}\tline ${index + 1}`).join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: '/workspace/notes.txt' }),
      toolResultEvent('tool-1', numberedLines),
      ...textEvents('The file has 40 lines.', 'mock-message-2'),
      successResult('The file has 40 lines.'),
    ],
  })

  await submitPrompt(Command, 'Read notes.txt')

  const tool = Locator('.ClaudeToolCall')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  const toolResult = tool.locator('.ClaudeToolResult')
  await expect(toolSummary).toHaveText('/workspace/notes.txt')
  await expect(lineCount).toHaveText('40 lines')
  await expect(toolResult).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
