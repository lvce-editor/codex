import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { savedSession, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.recent-sessions-corrupt'

// A transcript that cannot be read is skipped; the other sessions are still
// listed on the empty state.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      savedSession('login-session', 'Fix flaky login', 30 * 60_000),
      {
        ageMs: 60_000,
        lines: ['{"type":"user","message":', 'not json at all', ']]]'],
        sessionId: 'corrupt-session',
      },
      savedSession('readme-session', 'README outline', 86_400_000),
    ],
  })
  const items = Locator('.ClaudeRecentSession')
  const titles = Locator('.ClaudeRecentSessionTitle')
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)

  await expect(items).toHaveCount(2)
  await expect(firstTitle).toHaveText('Fix flaky login')
  await expect(secondTitle).toHaveText('README outline')
}
