import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.bookmark-response'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const outputs = Locator('.ClaudeAssistantText')
  const bookmarkButton = Locator('.ClaudeBookmarkResponseButton')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const bookmarks = Locator('.ClaudeResponseBookmarks')
  const items = Locator('.ClaudeResponseBookmarkItem')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  // A finished answer has a bookmark button next to its copy button.
  await expect(bookmarkButton).toHaveCount(1)
  await expect(bookmarkButton).toHaveAttribute('name', 'bookmarkResponse:run-1')
  await expect(bookmarkButton).toHaveAttribute('aria-label', 'Bookmark response')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'false')

  await clickButton(Command, 'bookmarkResponse:run-1')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'true')
  await expect(bookmarkButton).toHaveAttribute('aria-label', 'Remove response bookmark')

  // The Bookmarks slash command lists the bookmarked responses.
  await focusPrompt(Command)
  await setPrompt(Command, '/bookmarks')
  await expect(selected).toHaveText('Bookmarks')
  await KeyBoard.press('Enter')
  await expect(bookmarks).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(items).toHaveText('Mock Claude received: First chat')
}
