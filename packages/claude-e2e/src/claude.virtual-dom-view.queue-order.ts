import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.queue-order'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { delayMs: 300 })
  await submitPrompt(Command, 'First')
  await submitPrompt(Command, 'Second')
  await submitPrompt(Command, 'Third')

  const queued = Locator('.ClaudeQueuedMessage')
  const queuedSecond = queued.nth(0).locator('.ClaudeQueuedText')
  const queuedThird = queued.nth(1).locator('.ClaudeQueuedText')
  await expect(queued).toHaveCount(2)
  await expect(queuedSecond).toHaveText('Second')
  await expect(queuedThird).toHaveText('Third')

  // Each queued prompt starts after the previous turn, in the order it was
  // sent. An expectation waits for at most two seconds, and each turn takes
  // about 800ms, more on a slow runner, so each turn is awaited on its own.
  const prompts = Locator('.ClaudeUserMessageText')
  const statuses = Locator('.ClaudeRunStatus')
  const firstPrompt = prompts.nth(0)
  const secondPrompt = prompts.nth(1)
  const thirdPrompt = prompts.nth(2)
  const thirdStatus = statuses.nth(2)
  await expect(statuses).toHaveCount(2)
  await expect(firstPrompt).toHaveText('First')
  await expect(secondPrompt).toHaveText('Second')
  await expect(statuses).toHaveCount(3)
  await expect(thirdPrompt).toHaveText('Third')
  await expect(thirdStatus).toHaveText('')
  await expect(queued).toHaveCount(0)
}
