import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.previous-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const userMessages = Locator('.ClaudeUserMessageText')
  const outputs = Locator('.ClaudeAssistantText')

  for (const prompt of ['First chat', 'Second chat']) {
    await submitPrompt(Command, prompt)
    await expect(outputs).toHaveText(`Mock Claude received: ${prompt}`)
    await Command.executeExtensionCommand('claude.newChat')
    await expect(outputs).toHaveCount(0)
  }
  await submitPrompt(Command, 'Third chat')
  await expect(outputs).toHaveText('Mock Claude received: Third chat')

  // The sessions are newest first: Third, Second, First. Previous Session
  // goes up and wraps around from the newest to the oldest chat.
  await Command.executeExtensionCommand('claude.previousSession')
  await expect(userMessages).toHaveText('First chat')
  await Command.executeExtensionCommand('claude.previousSession')
  await expect(userMessages).toHaveText('Second chat')
  await Command.executeExtensionCommand('claude.nextSession')
  await expect(userMessages).toHaveText('First chat')
}
