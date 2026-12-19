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

export const name = 'claude.virtual-dom-view.tool-badge-success'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Running the command.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'echo ok' }),
      toolResultEvent('tool-1', 'ok'),
      ...textEvents('The command succeeded.', 'mock-message-2'),
      successResult('The command succeeded.'),
    ],
  })

  await submitPrompt(Command, 'Run the command')

  const tool = Locator('.ClaudeToolCall')
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  const badge = tool.locator('.ClaudeToolBadge')
  await expect(badge).toHaveCount(0)
}
