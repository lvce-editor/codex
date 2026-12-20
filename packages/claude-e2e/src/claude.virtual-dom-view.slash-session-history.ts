import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-session-history'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const history = Locator('.ClaudeHistory')
  const bookmarks = Locator('.ClaudeResponseBookmarks')
  const outputs = Locator('.ClaudeAssistantText')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  // Bookmarks opens the list of bookmarked responses of the chat, not the session history.
  await focusPrompt(Command)
  await setPrompt(Command, '/bookmarks')
  await expect(selected).toHaveText('Bookmarks')
  await KeyBoard.press('Enter')
  await expect(bookmarks).toBeVisible()
  await expect(history).toHaveCount(0)
  await clickButton(Command, 'toggleResponseBookmarks')
  await expect(bookmarks).toHaveCount(0)

  // Resume session is offered for a typed query and opens it too.
  await focusPrompt(Command)
  await setPrompt(Command, '/resume')
  await expect(selected).toHaveText('Resume session')
  await KeyBoard.press('Enter')
  await expect(input).toHaveValue('')
  await expect(history).toBeVisible()
  await clickButton(Command, 'toggleHistory')

  // New session starts a new chat.
  await focusPrompt(Command)
  await setPrompt(Command, '/new')
  await expect(selected).toHaveText('New session')
  await KeyBoard.press('Enter')
  await expect(outputs).toHaveCount(0)
}
