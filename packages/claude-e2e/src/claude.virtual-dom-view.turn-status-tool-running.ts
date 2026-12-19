import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, toolUseEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.turn-status-tool-running'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [...toolUseEvents('tool-1', 'Bash', { command: 'sleep 60' })],
    hang: true,
  })
  await submitPrompt(Command, 'Run the command')

  // The tool call never gets a result, so the turn keeps running below it.
  const tool = Locator('.ClaudeToolCall')
  const row = Locator('.ClaudeRunStatusRow')
  const status = Locator('.ClaudeRunStatus')
  const elapsed = Locator('.ClaudeRunElapsed')
  await expect(tool).toBeVisible()
  await expect(row).toBeVisible()
  await expect(status).toHaveText('Running…')
  await expect(elapsed).toHaveText('2s')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
