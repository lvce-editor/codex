import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.bookmark'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const bookmarkButton = Locator('.ClaudeBookmarkButton')
  const outputs = Locator('.ClaudeAssistantText')
  const userMessage = Locator('.ClaudeUserMessage')
  const sectionTitles = Locator('.ClaudeHistorySectionTitle')
  const bookmarksTitle = sectionTitles.nth(0)
  const recentTitle = sectionTitles.nth(1)
  const bookmarkedItem = Locator('.ClaudeHistoryItemBookmarked')
  const bookmarkedTitle = Locator('.ClaudeHistoryItemBookmarked .ClaudeHistoryItemTitle')
  const input = Locator('.ClaudeInput')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'false')
  await expect(bookmarkButton).toHaveAttribute('aria-label', 'Bookmark chat')

  await submitPrompt(Command, 'Keep this chat')
  await expect(outputs).toHaveText('Mock Claude received: Keep this chat')
  await clickButton(Command, 'toggleBookmark')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'true')
  await expect(bookmarkButton).toHaveAttribute('aria-label', 'Remove bookmark')

  await clickButton(Command, 'newChat')
  await expect(outputs).toHaveCount(0)
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'false')
  await submitPrompt(Command, 'Other chat')
  await expect(outputs).toHaveText('Mock Claude received: Other chat')
  // The prompt has the focus once the turn is done. A focus that arrives while the history is open closes it.
  await expect(input).toBeFocused()

  await clickButton(Command, 'toggleHistory')
  await expect(sectionTitles).toHaveCount(2)
  await expect(bookmarksTitle).toHaveText('Bookmarks')
  await expect(recentTitle).toHaveText('Recent')
  await expect(bookmarkedItem).toHaveCount(1)
  await expect(bookmarkedTitle).toHaveText('Keep this chat')

  await clickButton(Command, 'history:chat-1')
  await expect(userMessage).toHaveText('Keep this chat')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'true')

  await clickButton(Command, 'toggleBookmark')
  await expect(bookmarkButton).toHaveAttribute('aria-pressed', 'false')
}
