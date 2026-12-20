import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, searchableSessions, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-current-session-row'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: searchableSessions })
  const history = Locator('.ClaudeHistory')
  const historyItems = Locator('.ClaudeHistoryItem')
  const titles = Locator('.ClaudeHistoryItemTitle')
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  const fourthTitle = titles.nth(3)
  const currentItem = Locator('.ClaudeHistoryItemCurrent')
  const currentTitle = Locator('.ClaudeHistoryItemCurrent .ClaudeHistoryItemTitle')
  const currentTime = Locator('.ClaudeHistoryItemCurrent .ClaudeHistoryItemTime')
  const emptyHistory = Locator('.ClaudeHistoryEmpty')

  await clickButton(Command, 'toggleHistory')
  // The open chat has no prompt yet. It is listed first as Untitled, with the saved sessions after it.
  await expect(historyItems).toHaveCount(4)
  await expect(firstTitle).toHaveText('Untitled')
  await expect(currentTitle).toHaveText('Untitled')
  await expect(currentTime).toHaveText('now')
  await expect(currentItem).toHaveAttribute('aria-current', 'true')
  await expect(secondTitle).toHaveText('Fix flaky login')
  await expect(fourthTitle).toHaveText('Sum an array')
  await expect(emptyHistory).toHaveCount(0)

  // Choosing the open chat closes the session history.
  await clickButton(Command, 'history:current')
  await expect(history).toHaveCount(0)
}
