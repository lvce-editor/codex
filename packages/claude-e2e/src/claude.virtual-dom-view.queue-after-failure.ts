import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.queue-after-failure'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { delayMs: 300, failingPrompt: 'First', stderr: 'Mock failure' })
  await submitPrompt(Command, 'First')
  await submitPrompt(Command, 'Second')

  // A failed turn does not lose the queued prompt: it still runs.
  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)
  const secondStatus = statuses.nth(1)
  await expect(firstStatus).toHaveText('Failed')
  await expect(secondStatus).toHaveText('Done')
  const queued = Locator('.ClaudeQueuedMessage')
  await expect(queued).toHaveCount(0)
  const secondPrompt = Locator('.ClaudeUserMessageText').nth(1)
  const secondAnswer = Locator('.ClaudeAssistantText').nth(1)
  await expect(secondPrompt).toHaveText('Second')
  await expect(secondAnswer).toHaveText('[resumed mock-session-1] Mock Claude received: Second')
}
