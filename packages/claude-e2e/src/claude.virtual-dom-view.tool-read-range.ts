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

export const name = 'claude.virtual-dom-view.tool-read-range'

const numberedLines = Array.from({ length: 20 }, (_, index) => `${index + 10}\tline ${index + 10}`).join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading part of the file.'),
      ...toolUseEvents('tool-1', 'Read', { file_path: '/workspace/notes.txt', limit: 20, offset: 10 }),
      toolResultEvent('tool-1', numberedLines),
      ...textEvents('I read lines 10 to 29.', 'mock-message-2'),
      successResult('I read lines 10 to 29.'),
    ],
  })

  await submitPrompt(Command, 'Read lines 10 to 29 of notes.txt')

  const tool = Locator('.ClaudeToolCall')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  const toolResult = tool.locator('.ClaudeToolResult')
  await expect(lineCount).toHaveText('lines 10–29')
  await expect(toolResult).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
