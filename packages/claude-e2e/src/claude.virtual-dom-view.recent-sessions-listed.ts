import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { savedSession, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.recent-sessions-listed'

// The empty state lists the newest saved sessions with their relative times,
// like the recent sessions below the logo of the Claude Code VS Code
// extension.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      savedSession('array-session', 'Sum an array', 9 * 86_400_000),
      savedSession('login-session', 'Fix flaky login', 30 * 60_000),
      savedSession('readme-session', 'README outline', 86_400_000),
    ],
  })
  const recentSessions = Locator('.ClaudeEmpty .ClaudeRecentSessions')
  const heading = Locator('.ClaudeRecentSessionsTitle')
  const items = Locator('.ClaudeRecentSession')
  const firstItem = items.nth(0)
  const titles = Locator('.ClaudeRecentSessionTitle')
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  const thirdTitle = titles.nth(2)
  const times = Locator('.ClaudeRecentSessionTime')
  const firstTime = times.nth(0)
  const secondTime = times.nth(1)
  const thirdTime = times.nth(2)

  await expect(recentSessions).toBeVisible()
  await expect(heading).toHaveText('Recent sessions')
  await expect(items).toHaveCount(3)
  await expect(firstTitle).toHaveText('Fix flaky login')
  await expect(firstTime).toHaveText('30m')
  await expect(secondTitle).toHaveText('README outline')
  await expect(secondTime).toHaveText('1d')
  await expect(thirdTitle).toHaveText('Sum an array')
  await expect(thirdTime).toHaveText('1w')
  await expect(firstItem).toHaveAttribute('name', 'recentSession:session:login-session')
}
