import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-process-stop-then-prompt'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    turns: [{ chunks: ['Working on it'], hang: true, prompt: 'Long task' }],
  })
  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)
  const secondStatus = statuses.nth(1)
  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const secondOutput = outputs.nth(1)
  const errors = Locator('.ClaudeErrorMessage')

  await submitPrompt(Command, 'Long task')
  await expect(firstOutput).toHaveText('Working on it')
  await expect(firstStatus).toHaveClass('ClaudeRunStatusRunning')

  // Stop interrupts the turn; the CLI process of the chat keeps running.
  await Command.executeExtensionCommand('claude.stop')
  await expect(firstStatus).toHaveText('Stopped')

  await submitPrompt(Command, 'Next')
  await expect(secondStatus).toHaveText('')
  await expect(secondOutput).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: Next')
  await expect(firstOutput).toHaveText('Working on it')
  await expect(firstStatus).toHaveText('Stopped')
  await expect(errors).toHaveCount(0)
}
