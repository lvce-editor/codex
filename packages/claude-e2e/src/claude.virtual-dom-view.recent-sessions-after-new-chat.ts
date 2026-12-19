import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, savedSession, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.recent-sessions-after-new-chat'

// After New chat, the chat that was just open is the newest recent session of
// the empty state, above older saved sessions, and a click opens it again.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    sessionId: 'session-42',
    sessions: [savedSession('readme-session', 'README outline', 86_400_000)],
  })
  const items = Locator('.ClaudeRecentSession')
  const titles = Locator('.ClaudeRecentSessionTitle')
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  const times = Locator('.ClaudeRecentSessionTime')
  const firstTime = times.nth(0)
  const secondTime = times.nth(1)
  const outputs = Locator('.ClaudeAssistantText')
  const userMessages = Locator('.ClaudeUserMessage')

  await expect(items).toHaveCount(1)
  await submitPrompt(Command, 'Explain the build')
  await expect(outputs).toHaveText('Mock Claude received: Explain the build')
  await expect(items).toHaveCount(0)

  await clickButton(Command, 'newChat')
  await expect(outputs).toHaveCount(0)
  await expect(items).toHaveCount(2)
  await expect(firstTitle).toHaveText('Explain the build')
  await expect(firstTime).toHaveText('just now')
  await expect(secondTitle).toHaveText('README outline')
  await expect(secondTime).toHaveText('1d')

  await clickButton(Command, 'recentSession:chat-1')
  await expect(userMessages).toHaveText('Explain the build')
  await expect(outputs).toHaveText('Mock Claude received: Explain the build')
}
