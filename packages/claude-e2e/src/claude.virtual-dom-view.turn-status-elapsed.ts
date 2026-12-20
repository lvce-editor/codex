import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.turn-status-elapsed'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The first chunk arrives one second into the turn, so each wait below is short.
  await useMockDataAndShowClaude(Command, {
    chunks: ['Working on it'],
    delayMs: 1000,
    hang: true,
  })
  await submitPrompt(Command, 'Long task')

  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const elapsed = Locator('.ClaudeRunElapsed')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  await expect(output).toHaveText('Working on it')
  // The counter appears after two seconds and keeps counting up.
  await expect(elapsed).toHaveText('2s')
  await expect(elapsed).toHaveText('3s')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(elapsed).toHaveCount(0)
}
