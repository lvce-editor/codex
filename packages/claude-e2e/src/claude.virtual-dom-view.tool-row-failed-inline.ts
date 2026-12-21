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

export const name = 'claude.virtual-dom-view.tool-row-failed-inline'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Running the tests.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'npm test' }),
      toolResultEvent('tool-1', 'Error: test suite failed', true),
      ...textEvents('The tests failed.', 'mock-message-2'),
      successResult('The tests failed.'),
    ],
  })

  await submitPrompt(Command, 'Run the tests')

  // A failed call shows its badge and its error without a click, and has no
  // row to expand.
  const tool = Locator('.ClaudeToolCall')
  const badge = tool.locator('.ClaudeToolBadge')
  const row = tool.locator('.ClaudeToolRow')
  const toolResult = tool.locator('.ClaudeToolResult')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(badge).toHaveText('Failed')
  await expect(row).toHaveCount(0)
  await expect(toolResult).toHaveText('Error: test suite failed')
}
