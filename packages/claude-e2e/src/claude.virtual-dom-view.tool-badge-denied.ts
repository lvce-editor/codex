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

export const name = 'claude.virtual-dom-view.tool-badge-denied'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'rm -rf build' }),
      toolResultEvent('tool-1', "Claude requested permissions to use Bash, but you haven't granted it yet.", true),
      ...textEvents('The command was denied.', 'mock-message-2'),
      successResult('The command was denied.'),
    ],
  })

  await submitPrompt(Command, 'Remove the build folder')

  const tool = Locator('.ClaudeToolCall')
  const badge = tool.locator('.ClaudeToolBadge')
  await expect(badge).toHaveText('Denied')
  const deniedBadge = tool.locator('.ClaudeToolBadgeDenied')
  await expect(deniedBadge).toHaveCount(1)
}
