import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { apiErrorEvents, clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.retry-fails-again'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    // Both the prompt and its retry fail.
    promptEvents: [apiErrorEvents('overloaded', 'Overloaded'), apiErrorEvents('overloaded', 'Overloaded')],
  })
  const entries = Locator('.ClaudeEntry')
  const errors = Locator('.ClaudeEntryError-overloaded .ClaudeErrorMessage')
  const retry = Locator('.ClaudeRetryButton')

  await submitPrompt(Command, 'Hello')
  await expect(retry).toHaveCount(1)

  await clickButton(Command, 'retryEntry:run-1')

  // The retry shows its own error, and Try again stays available for it.
  await expect(entries).toHaveCount(2)
  await expect(errors).toHaveCount(2)
  await expect(retry).toHaveCount(2)
}
