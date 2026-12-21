import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, setHistoryFilter, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-regex-chars'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: [savedSession('regex-paren', 'Fix (flaky) .* tests', 5 * 60_000)] })
  const history = Locator('.ClaudeHistory')
  const historyItems = Locator('.ClaudeHistoryItem')
  const titles = Locator('.ClaudeHistoryItemTitle')
  const matches = Locator('.ClaudeHistoryItemMatch')
  const firstTitle = titles.nth(0)
  const emptyHistory = Locator('.ClaudeHistoryEmpty')

  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(2)

  // A parenthesis is searched for as text, so only the title that contains it is shown.
  await setHistoryFilter(Command, '(')
  await expect(historyItems).toHaveCount(1)
  await expect(firstTitle).toHaveText('Fix (flaky) .* tests')
  await expect(matches).toHaveText('(')

  // An unclosed bracket is no error and matches nothing.
  await setHistoryFilter(Command, '[')
  await expect(historyItems).toHaveCount(0)
  await expect(emptyHistory).toHaveText('No sessions found')
  await expect(history).toBeVisible()

  // The dot and the star match only their own characters, not every title.
  await setHistoryFilter(Command, '.*')
  await expect(historyItems).toHaveCount(1)
  await expect(matches).toHaveText('.*')

  await setHistoryFilter(Command, '')
  await expect(historyItems).toHaveCount(2)
  await expect(emptyHistory).toHaveCount(0)
}
