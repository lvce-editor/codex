import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.bookmark-response-toggle'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const outputs = Locator('.ClaudeAssistantText')
  const bookmarkButton = Locator('.ClaudeBookmarkResponseButton')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const bookmarks = Locator('.ClaudeResponseBookmarks')
  const items = Locator('.ClaudeResponseBookmarkItem')
  const emptyText = Locator('.ClaudeResponseBookmarks .ClaudeHistoryEmpty')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')

  await clickButton(Command, 'bookmarkResponse:run-1')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'true')

  // Clicking again removes the bookmark and the label says so.
  await clickButton(Command, 'bookmarkResponse:run-1')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'false')
  await expect(bookmarkButton).toHaveAttribute('aria-label', 'Bookmark response')

  // The Bookmarks list no longer has the response and shows its empty state.
  await focusPrompt(Command)
  await setPrompt(Command, '/bookmarks')
  await expect(selected).toHaveText('Bookmarks')
  await KeyBoard.press('Enter')
  await expect(bookmarks).toBeVisible()
  await expect(items).toHaveCount(0)
  await expect(emptyText).toHaveText('Bookmark a response with the bookmark button under it to keep it here.')

  // The close button hides the list.
  await clickButton(Command, 'toggleResponseBookmarks')
  await expect(bookmarks).toHaveCount(0)
}
