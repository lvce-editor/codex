import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-process-new-chat-ends-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const statuses = Locator('.ClaudeRunStatus')
  const secondStatus = statuses.nth(1)
  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const secondOutput = outputs.nth(1)

  await submitPrompt(Command, 'Hello')
  await expect(statuses).toHaveText('Done')
  await expect(firstOutput).toHaveText('Mock Claude received: Hello')

  // A new chat starts a new session: no --resume, and a new session id.
  await Command.executeExtensionCommand('claude.newChat')
  await expect(outputs).toHaveCount(0)
  await submitPrompt(Command, 'Fresh start')
  await expect(statuses).toHaveText('Done')
  await expect(firstOutput).toHaveText('Mock Claude received: Fresh start')

  await submitPrompt(Command, 'Again')
  await expect(secondStatus).toHaveText('Done')
  await expect(secondOutput).toHaveText('[session mock-session-2, prompt 2] Mock Claude received: Again')
}
