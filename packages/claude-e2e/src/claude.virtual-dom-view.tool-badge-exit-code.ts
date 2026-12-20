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

export const name = 'claude.virtual-dom-view.tool-badge-exit-code'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Running the tests.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'npm test' }),
      toolResultEvent('tool-1', 'Exit code 2\nTest suite failed.', true),
      ...textEvents('The tests failed.', 'mock-message-2'),
      successResult('The tests failed.'),
    ],
  })

  await submitPrompt(Command, 'Run the tests')

  const tool = Locator('.ClaudeToolCall')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  const badge = tool.locator('.ClaudeToolBadge')
  await expect(badge).toHaveText('Exit code 2')
  await expect(badge).toHaveCount(1)
}
