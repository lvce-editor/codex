import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, searchableSessions, setHistoryFilter, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-filter'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: searchableSessions })
  const history = Locator('.ClaudeHistory')
  const searchInput = Locator('.ClaudeHistorySearch')
  const historyItems = Locator('.ClaudeHistoryItem')
  const firstTitle = Locator('.ClaudeHistoryItemTitle').nth(0)
  const secondTitle = Locator('.ClaudeHistoryItemTitle').nth(1)

  await clickButton(Command, 'toggleHistory')
  // The open chat, which is empty, is listed first with the three sessions.
  await expect(historyItems).toHaveCount(4)
  await expect(searchInput).toHaveValue('')

  // The filter matches titles regardless of case.
  await setHistoryFilter(Command, 'flaky')
  await expect(searchInput).toHaveValue('flaky')
  await expect(historyItems).toHaveCount(1)
  await expect(firstTitle).toHaveText('Fix flaky login')

  // Clearing the text shows every session again.
  await setHistoryFilter(Command, '')
  await expect(historyItems).toHaveCount(4)
  await expect(firstTitle).toHaveText('Untitled')
  await expect(secondTitle).toHaveText('Fix flaky login')
  await expect(history).toBeVisible()
}
