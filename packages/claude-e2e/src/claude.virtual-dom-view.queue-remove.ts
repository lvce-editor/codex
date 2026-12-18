import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.queue-remove'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { delayMs: 300 })
  await submitPrompt(Command, 'First')
  await submitPrompt(Command, 'Second')

  const queued = Locator('.ClaudeQueuedMessage')
  await expect(queued).toHaveCount(1)
  await clickButton(Command, 'removeQueued:0')
  await expect(queued).toHaveCount(0)

  // The first turn finishes, and the removed prompt is never sent.
  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)
  await expect(firstStatus).toHaveText('Done')
  await expect(statuses).toHaveCount(1)
  const prompts = Locator('.ClaudeUserMessageText')
  const input = Locator('.ClaudeInput')
  await expect(prompts).toHaveCount(1)
  await expect(input).toHaveValue('')
}
