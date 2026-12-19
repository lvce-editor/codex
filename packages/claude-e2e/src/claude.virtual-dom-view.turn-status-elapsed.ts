import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.turn-status-elapsed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: ['Working on it'],
    hang: true,
  })
  await submitPrompt(Command, 'Long task')

  const status = Locator('.ClaudeRunStatus')
  const elapsed = Locator('.ClaudeRunElapsed')
  await expect(status).toHaveText('Running…')
  // The counter appears after two seconds and keeps counting up.
  await expect(elapsed).toHaveText('2s')
  await expect(elapsed).toHaveText('3s')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(elapsed).toHaveCount(0)
}
