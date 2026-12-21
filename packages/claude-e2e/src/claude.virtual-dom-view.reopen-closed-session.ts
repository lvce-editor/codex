import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.reopen-closed-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-reopen' })
  const userMessages = Locator('.ClaudeUserMessageText')
  const outputs = Locator('.ClaudeAssistantText')
  const followUpOutput = outputs.nth(1)
  const emptyTitle = Locator('.ClaudeEmptyTitle')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await Command.executeExtensionCommand('claude.newChat')
  await expect(outputs).toHaveCount(0)
  await expect(emptyTitle).toBeVisible()

  // The chat that New Chat closed is back.
  await Command.executeExtensionCommand('claude.reopenClosedSession')
  await expect(userMessages).toHaveText('First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  // A follow-up prompt continues its Claude session.
  await submitPrompt(Command, 'Follow-up')
  await expect(outputs).toHaveCount(2)
  await expect(followUpOutput).toHaveText('[resumed session-reopen] Mock Claude received: Follow-up')
}
