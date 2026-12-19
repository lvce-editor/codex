import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-process-follow-up-same-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { delayMs: 20 })
  const statuses = Locator('.ClaudeRunStatus')
  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const secondOutput = outputs.nth(1)
  const secondStatus = statuses.nth(1)

  await submitPrompt(Command, 'First')
  await expect(statuses).toHaveText('Done')
  await expect(firstOutput).toHaveText('Mock Claude received: First')

  // The second prompt is written to the CLI process of the chat, which
  // answers it as the second prompt of the same session, without --resume.
  await submitPrompt(Command, 'Second')
  await expect(outputs).toHaveCount(2)
  await expect(secondStatus).toHaveText('Done')
  await expect(secondOutput).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: Second')
}
