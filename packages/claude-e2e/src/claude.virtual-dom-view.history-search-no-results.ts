import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, searchableSessions, setHistoryFilter, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-no-results'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: searchableSessions })
  const historyItems = Locator('.ClaudeHistoryItem')
  const emptyHistory = Locator('.ClaudeHistoryEmpty')

  await clickButton(Command, 'toggleHistory')
  // The open chat, which is empty, is listed first with the three sessions.
  await expect(historyItems).toHaveCount(4)

  await setHistoryFilter(Command, 'zzz')
  await expect(historyItems).toHaveCount(0)
  await expect(emptyHistory).toHaveText('No sessions found')

  // The text of an empty history is kept when the filter is cleared.
  await setHistoryFilter(Command, '')
  await expect(emptyHistory).toHaveCount(0)
  await expect(historyItems).toHaveCount(4)
}
