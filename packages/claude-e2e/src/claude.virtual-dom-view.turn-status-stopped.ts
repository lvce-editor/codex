import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.turn-status-stopped'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: ['Working on it'],
    hang: true,
  })
  await submitPrompt(Command, 'Long task')

  const status = Locator('.ClaudeRunStatus')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  const spinner = Locator('.ClaudeRunSpinner')
  await expect(spinner).toHaveCount(0)
}
