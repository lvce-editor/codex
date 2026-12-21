import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.recent-sessions-empty-state-resume'

// A click on a recent session of the empty state opens it with its messages,
// and a follow-up prompt resumes it.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessions: [
      savedSession('login-session', 'Fix flaky login', 30 * 60_000, 'Why does login fail sometimes?', 'A missing await in auth.js.'),
      savedSession('readme-session', 'README outline', 86_400_000),
    ],
  })
  const empty = Locator('.ClaudeEmpty')
  const items = Locator('.ClaudeRecentSession')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const secondOutput = outputs.nth(1)
  const headerTitle = Locator('.ClaudeTitle')

  await expect(items).toHaveCount(2)
  await clickButton(Command, 'recentSession:session:login-session')

  await expect(empty).toHaveCount(0)
  await expect(userMessages).toHaveText('Why does login fail sometimes?')
  await expect(outputs).toHaveText('A missing await in auth.js.')
  await expect(headerTitle).toHaveText('Fix flaky login')

  await submitPrompt(Command, 'Show the fix')
  await expect(outputs).toHaveCount(2)
  await expect(secondOutput).toHaveText('[resumed login-session] Mock Claude received: Show the fix')
}
