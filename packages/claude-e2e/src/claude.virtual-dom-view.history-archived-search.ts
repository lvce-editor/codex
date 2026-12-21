import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, setHistoryFilter, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-archived-search'

const fortyDaysMs = 40 * 24 * 3_600_000

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [savedSession('search-recent', 'Sum an array', 5 * 60_000), savedSession('search-archived', 'Fix flaky login', fortyDaysMs)],
  })
  const historyItems = Locator('.ClaudeHistoryItem')
  const itemTitles = Locator('.ClaudeHistoryItemTitle')
  const archivedToggle = Locator('.ClaudeHistorySectionToggle')
  const firstItemTitle = itemTitles.nth(0)
  const secondItemTitle = itemTitles.nth(1)

  await clickButton(Command, 'toggleHistory')
  await expect(archivedToggle).toHaveAttribute('aria-expanded', 'false')
  // The open chat, which is empty, and the recent session.
  await expect(historyItems).toHaveCount(2)

  // A search finds the archived session, which is listed even while folded.
  await setHistoryFilter(Command, 'flaky')
  await expect(historyItems).toHaveCount(1)
  await expect(firstItemTitle).toHaveText('Fix flaky login')
  await expect(archivedToggle).toHaveText('Archived sessions · 1')

  // Clearing the search folds the group again.
  await setHistoryFilter(Command, '')
  await expect(historyItems).toHaveCount(2)
  await expect(secondItemTitle).toHaveText('Sum an array')
  await expect(archivedToggle).toHaveAttribute('aria-expanded', 'false')
}
