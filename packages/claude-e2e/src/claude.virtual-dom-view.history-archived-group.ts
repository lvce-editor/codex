import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-archived-group'

const fortyDaysMs = 40 * 24 * 3_600_000

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [savedSession('archive-recent', 'Recent session', 2 * 60_000), savedSession('archive-old', 'Old session', fortyDaysMs)],
  })
  const historyItems = Locator('.ClaudeHistoryItem')
  const itemTitles = Locator('.ClaudeHistoryItemTitle')
  const archivedToggle = Locator('.ClaudeHistorySectionToggle')
  const sectionTitles = Locator('.ClaudeHistorySectionTitle')
  const recentTitle = sectionTitles.nth(0)
  // The open chat is listed first, before its first prompt.
  const recentItemTitle = itemTitles.nth(1)
  const archivedItemTitle = itemTitles.nth(2)
  const userMessage = Locator('.ClaudeUserMessage')

  await clickButton(Command, 'toggleHistory')
  // The session of 40 days ago is archived, so only the open chat and the recent one are listed.
  await expect(recentTitle).toHaveText('Recent')
  await expect(historyItems).toHaveCount(2)
  await expect(recentItemTitle).toHaveText('Recent session')
  // The archived group is folded and counts its sessions.
  await expect(archivedToggle).toHaveText('Archived sessions · 1')
  await expect(archivedToggle).toHaveAttribute('aria-expanded', 'false')

  await clickButton(Command, 'toggleArchivedSessions')
  await expect(archivedToggle).toHaveAttribute('aria-expanded', 'true')
  await expect(historyItems).toHaveCount(3)
  await expect(archivedItemTitle).toHaveText('Old session')

  // Folding the group hides its sessions again.
  await clickButton(Command, 'toggleArchivedSessions')
  await expect(archivedToggle).toHaveAttribute('aria-expanded', 'false')
  await expect(historyItems).toHaveCount(2)

  // An archived session can still be opened.
  await clickButton(Command, 'toggleArchivedSessions')
  await clickButton(Command, 'history:session:archive-old')
  await expect(userMessage).toHaveText('Old session')

  // The open chat is never archived, so it is listed under Recent again.
  await clickButton(Command, 'toggleHistory')
  await expect(archivedToggle).toHaveCount(0)
  await expect(historyItems).toHaveCount(2)
}
