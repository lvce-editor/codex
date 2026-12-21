import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.recent-sessions-seeded'

// With six saved sessions, the empty state lists only the three newest, newest
// first, while the session history still lists all six after the open chat.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      savedSession('session-1', 'Session one', 5 * 60_000),
      savedSession('session-2', 'Session two', 10 * 60_000),
      savedSession('session-3', 'Session three', 15 * 60_000),
      savedSession('session-4', 'Session four', 2 * 3_600_000),
      savedSession('session-5', 'Session five', 86_400_000),
      savedSession('session-6', 'Session six', 9 * 86_400_000),
    ],
  })
  const items = Locator('.ClaudeEmpty .ClaudeRecentSession')
  const titles = Locator('.ClaudeEmpty .ClaudeRecentSessionTitle')
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  const thirdTitle = titles.nth(2)
  const times = Locator('.ClaudeEmpty .ClaudeRecentSessionTime')
  const firstTime = times.nth(0)
  const secondTime = times.nth(1)
  const thirdTime = times.nth(2)
  const historyItems = Locator('.ClaudeHistoryItem')
  const firstHistoryItem = historyItems.nth(0)
  const lastHistoryTitle = Locator('.ClaudeHistoryItemTitle').nth(6)

  await expect(items).toHaveCount(3)
  await expect(firstTitle).toHaveText('Session one')
  await expect(firstTime).toHaveText('5m')
  await expect(secondTitle).toHaveText('Session two')
  await expect(secondTime).toHaveText('10m')
  await expect(thirdTitle).toHaveText('Session three')
  await expect(thirdTime).toHaveText('15m')

  await clickButton(Command, 'toggleHistory')
  // The open chat, which has no prompt yet, is listed first.
  await expect(historyItems).toHaveCount(7)
  await expect(firstHistoryItem).toHaveAttribute('aria-current', 'true')
  await expect(lastHistoryTitle).toHaveText('Session six')
}
