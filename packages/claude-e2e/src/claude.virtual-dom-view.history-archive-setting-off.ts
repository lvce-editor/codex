import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-archive-setting-off'

const fortyDaysMs = 40 * 24 * 3_600_000

export const test: Test = async ({ Command, expect, Locator, Settings }) => {
  const historyItems = Locator('.ClaudeHistoryItem')
  const itemTitles = Locator('.ClaudeHistoryItemTitle')
  const sectionTitles = Locator('.ClaudeHistorySectionTitle')
  const recentTitle = sectionTitles.nth(0)
  // The open chat is listed first, before its first prompt.
  const recentItemTitle = itemTitles.nth(1)
  const archivedItemTitle = itemTitles.nth(2)
  const archivedToggle = Locator('.ClaudeHistorySectionToggle')

  await Settings.update({ 'claude.archiveInactiveSessions': false })
  try {
    await useMockDataAndShowClaude(Command, {
      sessions: [savedSession('archive-recent', 'Recent session', 2 * 60_000), savedSession('archive-old', 'Old session', fortyDaysMs)],
    })
    await clickButton(Command, 'toggleHistory')
    // Both sessions stay in Recent and there is no Archived group.
    await expect(sectionTitles).toHaveCount(1)
    await expect(recentTitle).toHaveText('Recent')
    await expect(archivedToggle).toHaveCount(0)
    await expect(historyItems).toHaveCount(3)
    await expect(recentItemTitle).toHaveText('Recent session')
    await expect(archivedItemTitle).toHaveText('Old session')
  } finally {
    await Settings.update({ 'claude.archiveInactiveSessions': true })
  }
}
