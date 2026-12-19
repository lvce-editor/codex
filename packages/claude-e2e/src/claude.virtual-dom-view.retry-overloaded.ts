import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { apiErrorEvents, clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.retry-overloaded'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    // The first prompt fails as if the API were overloaded. The retry, the
    // next prompt of the same process, succeeds.
    promptEvents: [apiErrorEvents('overloaded', 'Overloaded')],
  })

  await submitPrompt(Command, 'Hello')

  const entries = Locator('.ClaudeEntry')
  const error = Locator('.ClaudeEntryError-overloaded .ClaudeErrorMessage')
  const retry = Locator('.ClaudeRetryButton')
  const userMessages = Locator('.ClaudeUserMessage')
  const output = Locator('.ClaudeAssistantText')
  await expect(error).toHaveText('Claude is overloaded right now. Try again in a moment.')
  await expect(retry).toHaveCount(1)

  await clickButton(Command, 'retryEntry:run-1')

  // The same prompt is sent again as a new turn, and its answer is shown.
  await expect(entries).toHaveCount(2)
  await expect(userMessages).toHaveCount(2)
  await expect(output).toContainText('Mock Claude received: Hello')
  // The failed turn keeps its Try again button.
  await expect(retry).toHaveCount(1)
}
