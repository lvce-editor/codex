import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.clear-command'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const userMessages = Locator('.ClaudeUserMessage')
  const emptyTitle = Locator('.ClaudeEmptyTitle')
  const historyItems = Locator('.ClaudeHistoryItem')
  const titles = Locator('.ClaudeHistoryItemTitle')
  // The open chat, which is empty after /clear, is listed first.
  const firstTitle = titles.nth(1)
  const secondTitle = titles.nth(2)

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  // Typing /clear offers the Clear session command.
  await focusPrompt(Command)
  await setPrompt(Command, '/clear')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Clear session')

  // Enter clears the conversation instead of asking Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(outputs).toHaveCount(0)
  await expect(userMessages).toHaveCount(0)
  await expect(emptyTitle).toBeVisible()

  // The next prompt starts a new Claude session instead of resuming the old one.
  await submitPrompt(Command, 'Second chat')
  await expect(outputs).toHaveText('Mock Claude received: Second chat')

  // Sending /clear with the menu closed clears the conversation too.
  await focusPrompt(Command)
  await setPrompt(Command, '/clear')
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await clickButton(Command, 'submit')
  await expect(input).toHaveValue('')
  await expect(outputs).toHaveCount(0)
  await expect(userMessages).toHaveCount(0)
  await expect(emptyTitle).toBeVisible()

  // The cleared chats stay available in the session history.
  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(3)
  await expect(firstTitle).toHaveText('Second chat')
  await expect(secondTitle).toHaveText('First chat')
}
