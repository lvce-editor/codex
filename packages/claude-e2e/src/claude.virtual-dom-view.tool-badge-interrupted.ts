import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-badge-interrupted'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...toolUseEvents('tool-1', 'Bash', { command: 'sleep 60' })],
    hang: true,
  })
  await submitPrompt(Command, 'Run the command')

  // The tool call never gets a result. Stopping the turn cancels it.
  const tool = Locator('.ClaudeToolCall')
  await expect(tool).toHaveClass('ClaudeDotProgress')

  await Command.executeExtensionCommand('claude.stop')
  const status = Locator('.ClaudeRunStatus')
  await expect(status).toHaveText('Stopped')
  await expect(tool).toHaveClass('ClaudeDotCancelled')
  const badge = tool.locator('.ClaudeToolBadge')
  await expect(badge).toHaveText('Cancelled')
}
