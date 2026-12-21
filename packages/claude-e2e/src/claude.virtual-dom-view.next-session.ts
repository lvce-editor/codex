import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.next-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const userMessages = Locator('.ClaudeUserMessageText')
  const outputs = Locator('.ClaudeAssistantText')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await Command.executeExtensionCommand('claude.newChat')
  await expect(outputs).toHaveCount(0)
  await submitPrompt(Command, 'Second chat')
  await expect(outputs).toHaveText('Mock Claude received: Second chat')

  // Next Session switches to the other chat, and back again.
  await Command.executeExtensionCommand('claude.nextSession')
  await expect(userMessages).toHaveText('First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await Command.executeExtensionCommand('claude.nextSession')
  await expect(userMessages).toHaveText('Second chat')
  await expect(outputs).toHaveText('Mock Claude received: Second chat')
}
