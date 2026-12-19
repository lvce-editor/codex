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

export const name = 'claude.virtual-dom-view.tool-output-error-wraps'

const errorMessage = `EACCES: permission denied, open '/workspace/${'nested/'.repeat(60)}file.txt' END-OF-ERROR`

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Writing the file.'),
      ...toolUseEvents('tool-1', 'Write', { content: 'a', file_path: '/workspace/file.txt' }),
      toolResultEvent('tool-1', errorMessage, true),
      ...textEvents('The write failed.', 'mock-message-2'),
      successResult('The write failed.'),
    ],
  })

  await submitPrompt(Command, 'Write the file')

  const tool = Locator('.ClaudeToolCall')
  const toolResult = tool.locator('.ClaudeToolResult')
  // The whole error is readable in the error card, wrapped instead of cut off.
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(toolResult).toHaveText(errorMessage)
  await expect(toolResult).toHaveCSS('whiteSpace', 'pre-wrap')
  await expect(toolResult).toHaveCSS('overflowX', 'hidden')
}
