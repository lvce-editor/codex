import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusHistorySearch, searchableSessions, setHistoryFilter, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-clear'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: searchableSessions })
  const history = Locator('.ClaudeHistory')
  const searchInput = Locator('.ClaudeHistorySearch')
  const historyItems = Locator('.ClaudeHistoryItem')

  await clickButton(Command, 'toggleHistory')
  await focusHistorySearch(Command)
  await setHistoryFilter(Command, 'flaky')
  await expect(historyItems).toHaveCount(1)

  // The first Escape clears the filter and keeps the history open.
  await KeyBoard.press('Escape')
  await expect(searchInput).toHaveValue('')
  await expect(historyItems).toHaveCount(3)
  await expect(history).toBeVisible()

  // The second Escape closes the history.
  await KeyBoard.press('Escape')
  await expect(history).toHaveCount(0)

  // Opening it again starts with an empty filter.
  await clickButton(Command, 'toggleHistory')
  await expect(searchInput).toHaveValue('')
  await expect(historyItems).toHaveCount(3)
}
