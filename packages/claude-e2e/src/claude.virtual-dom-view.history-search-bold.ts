import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, setHistoryFilter, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-bold'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: [savedSession('bold-repeat', 'Login, LOGIN and login', 5 * 60_000)] })
  const historyItems = Locator('.ClaudeHistoryItem')
  const titles = Locator('.ClaudeHistoryItemTitle')
  const matches = Locator('.ClaudeHistoryItemMatch')
  const firstMatch = matches.nth(0)
  const secondMatch = matches.nth(1)
  const thirdMatch = matches.nth(2)
  const firstTitle = titles.nth(0)

  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(2)
  // Without a filter no part of a title is emphasized.
  await expect(matches).toHaveCount(0)

  // Every occurrence of the text is emphasized, whatever its case.
  await setHistoryFilter(Command, 'login')
  await expect(historyItems).toHaveCount(1)
  await expect(firstTitle).toHaveText('Login, LOGIN and login')
  await expect(matches).toHaveCount(3)
  await expect(firstMatch).toHaveText('Login')
  await expect(secondMatch).toHaveText('LOGIN')
  await expect(thirdMatch).toHaveText('login')

  // The spaces around the text are ignored.
  await setHistoryFilter(Command, ' LOGIN ')
  await expect(matches).toHaveCount(3)

  // Clearing the text removes the emphasis.
  await setHistoryFilter(Command, '')
  await expect(historyItems).toHaveCount(2)
  await expect(matches).toHaveCount(0)
}
