import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.queue-while-running'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { delayMs: 300 })
  await submitPrompt(Command, 'First')

  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)
  const secondStatus = statuses.nth(1)
  await expect(firstStatus).toHaveClass('ClaudeRunStatusRunning')

  // While the first turn runs, the prompt waits in the queue.
  await submitPrompt(Command, 'Second')
  const queued = Locator('.ClaudeQueuedMessage')
  const queuedLabel = queued.locator('.ClaudeQueuedLabel')
  const queuedText = queued.locator('.ClaudeQueuedText')
  await expect(queued).toHaveCount(1)
  await expect(queuedLabel).toHaveText('Queued')
  await expect(queuedText).toHaveText('Second')
  const input = Locator('.ClaudeInput')
  await expect(input).toHaveValue('')
  await expect(statuses).toHaveCount(1)

  // When the first turn is done, the queued prompt runs and is answered.
  await expect(firstStatus).toHaveText('')
  await expect(secondStatus).toHaveText('')
  await expect(queued).toHaveCount(0)
  const secondPrompt = Locator('.ClaudeUserMessageText').nth(1)
  const secondAnswer = Locator('.ClaudeAssistantText').nth(1)
  await expect(secondPrompt).toHaveText('Second')
  await expect(secondAnswer).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: Second')
}
