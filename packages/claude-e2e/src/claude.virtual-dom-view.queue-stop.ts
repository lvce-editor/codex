import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.queue-stop'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { hang: true })
  await submitPrompt(Command, 'Long task')
  await submitPrompt(Command, 'Queued follow-up')

  const queued = Locator('.ClaudeQueuedMessage')
  await expect(queued).toHaveCount(1)
  await Command.executeExtensionCommand('claude.stop')

  // Stop keeps the queued prompt. It is not sent, and it is not dropped.
  const status = Locator('.ClaudeRunStatus')
  const queuedText = queued.locator('.ClaudeQueuedText')
  const hint = Locator('.ClaudeQueuedHint')
  await expect(status).toHaveText('Stopped')
  await expect(queuedText).toHaveText('Queued follow-up')
  await expect(hint).toHaveText('Queued messages run after your next prompt.')
  const prompts = Locator('.ClaudeUserMessageText')
  const stop = Locator('.ClaudeStopButton')
  await expect(prompts).toHaveCount(1)
  await expect(stop).toHaveCount(0)
}
