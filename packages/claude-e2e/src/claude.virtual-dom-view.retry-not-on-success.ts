// cspell:ignore Entrystopped
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.retry-not-on-success'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    turns: [{ hang: true, prompt: 'Slow' }],
  })
  const output = Locator('.ClaudeAssistantText')
  const retry = Locator('.ClaudeRetryButton')
  const stoppedStatus = Locator('.ClaudeEntrystopped .ClaudeRunStatus')

  // A successful turn has no Try again.
  await submitPrompt(Command, 'Hello')
  await expect(output).toContainText('Mock Claude received: Hello')
  await expect(retry).toHaveCount(0)

  // A turn that the user stopped has no Try again either.
  await submitPrompt(Command, 'Slow down')
  await clickButton(Command, 'stop')
  await expect(stoppedStatus).toHaveText('Stopped')
  await expect(retry).toHaveCount(0)
}
