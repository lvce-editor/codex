import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  expectTurnAtTop,
  focusPrompt,
  longAnswerChunks,
  setPrompt,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.bookmark-response-jump'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  // Every answer is taller than the view, so the transcript has to scroll.
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
  })

  const outputs = Locator('.ClaudeAssistantText')
  const bookmarkButtons = Locator('.ClaudeBookmarkResponseButton')
  const bookmarks = Locator('.ClaudeResponseBookmarks')
  const items = Locator('.ClaudeResponseBookmarkItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  const firstOutput = outputs.nth(0)
  const secondOutput = outputs.nth(1)
  const thirdOutput = outputs.nth(2)
  const secondBookmarkButton = bookmarkButtons.nth(1)

  // Three turns; the middle one is bookmarked.
  await submitPrompt(Command, 'First long answer')
  await expect(firstOutput).toContainText('Paragraph 60 of the long answer.')
  await submitPrompt(Command, 'Second long answer')
  await expect(secondOutput).toContainText('Paragraph 60 of the long answer.')
  await clickButton(Command, 'bookmarkResponse:run-2')
  await expect(secondBookmarkButton).toHaveAttribute('aria-pressed', 'true')
  await submitPrompt(Command, 'Third long answer')
  await expect(thirdOutput).toContainText('Paragraph 60 of the long answer.')

  // The Bookmarks list has the one bookmarked response; a click on it jumps there.
  await focusPrompt(Command)
  await setPrompt(Command, '/bookmarks')
  await expect(selected).toHaveText('Bookmarks')
  await KeyBoard.press('Enter')
  await expect(items).toHaveCount(1)
  await clickButton(Command, 'jumpToBookmark:run-2')

  // The list closes, and the turn of the bookmarked answer starts the transcript.
  await expect(bookmarks).toHaveCount(0)
  await expectTurnAtTop(Command, expect, Locator, 1)
}
