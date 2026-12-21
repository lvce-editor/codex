import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.reopen-nothing-closed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const userMessages = Locator('.ClaudeUserMessageText')
  const firstUserMessage = userMessages.nth(0)
  const outputs = Locator('.ClaudeAssistantText')
  const secondOutput = outputs.nth(1)
  const emptyTitle = Locator('.ClaudeEmptyTitle')
  const errorMessage = Locator('.ClaudeErrorMessage')

  // Without any chat, the empty view stays.
  await Command.executeExtensionCommand('claude.reopenClosedSession')
  await expect(emptyTitle).toBeVisible()
  await expect(errorMessage).toHaveCount(0)

  // No chat was closed yet: the open chat stays, without an error. The next
  // prompt still goes to the same chat, so a late switch would show here.
  await submitPrompt(Command, 'Only chat')
  await expect(outputs).toHaveText('Mock Claude received: Only chat')
  await Command.executeExtensionCommand('claude.reopenClosedSession')
  await submitPrompt(Command, 'Still here')
  await expect(outputs).toHaveCount(2)
  await expect(secondOutput).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: Still here')
  await expect(firstUserMessage).toHaveText('Only chat')
  await expect(errorMessage).toHaveCount(0)
}
