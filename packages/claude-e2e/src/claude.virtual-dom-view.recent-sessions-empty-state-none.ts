import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.recent-sessions-empty-state-none'

// Without saved sessions or earlier chats, the empty state has no recent
// sessions section.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: [] })
  const emptyTitle = Locator('.ClaudeEmptyTitle')
  const emptyText = Locator('.ClaudeEmptyText')
  const recentSessions = Locator('.ClaudeRecentSessions')
  const items = Locator('.ClaudeRecentSession')

  await expect(emptyTitle).toBeVisible()
  await expect(emptyText).toBeVisible()
  await expect(recentSessions).toHaveCount(0)
  await expect(items).toHaveCount(0)
}
