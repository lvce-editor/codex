import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-history'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const historyButton = Locator('.ClaudeHistoryButton')
  const history = Locator('.ClaudeHistory')
  const emptyHistory = Locator('.ClaudeHistoryEmpty')
  const historyItems = Locator('.ClaudeHistoryItem')
  const currentTitle = Locator(
    '.ClaudeHistoryItemCurrent .ClaudeHistoryItemTitle',
  )
  const currentTime = Locator(
    '.ClaudeHistoryItemCurrent .ClaudeHistoryItemTime',
  )
  const titles = Locator('.ClaudeHistoryItemTitle')
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  const userMessage = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const followUpOutput = outputs.nth(1)

  await clickButton(Command, 'toggleHistory')
  await expect(history).toBeVisible()
  await expect(historyButton).toHaveAttribute('aria-expanded', 'true')
  await expect(emptyHistory).toHaveText('No previous chats')
  await clickButton(Command, 'toggleHistory')
  await expect(history).toHaveCount(0)

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await clickButton(Command, 'newChat')
  await expect(outputs).toHaveCount(0)
  await submitPrompt(Command, 'Second chat')
  await expect(outputs).toHaveText('Mock Claude received: Second chat')

  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(2)
  await expect(currentTitle).toHaveText('Second chat')
  await expect(currentTime).toHaveText('just now')
  await expect(firstTitle).toHaveText('Second chat')
  await expect(secondTitle).toHaveText('First chat')

  await clickButton(Command, 'history:chat-1')
  await expect(history).toHaveCount(0)
  await expect(userMessage).toHaveText('First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  // A follow-up prompt continues the Claude session of the opened chat.
  await submitPrompt(Command, 'Follow-up')
  await expect(outputs).toHaveCount(2)
  await expect(followUpOutput).toHaveText(
    '[resumed session-42] Mock Claude received: Follow-up',
  )

  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(2)
  await expect(firstTitle).toHaveText('First chat')
  await expect(secondTitle).toHaveText('Second chat')
}
