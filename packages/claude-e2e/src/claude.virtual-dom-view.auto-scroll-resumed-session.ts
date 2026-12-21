import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { checkTranscriptAtBottom, clickButton, longSessionLines, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.auto-scroll-resumed-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  // A long chat that the Claude CLI saved earlier.
  await useMockDataAndShowClaude(Command, {
    sessions: [
      {
        ageMs: 60_000,
        lines: longSessionLines(12),
        sessionId: 'long-session-1',
      },
    ],
  })

  const history = Locator('.ClaudeHistory')
  const historyItems = Locator('.ClaudeHistoryItem')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatestVisible')
  const lastOutput = outputs.nth(11)

  await clickButton(Command, 'toggleHistory')
  // The open chat, which is empty, is listed first with the saved session.
  await expect(historyItems).toHaveCount(2)
  await clickButton(Command, 'history:session:long-session-1')
  await expect(history).toHaveCount(0)
  await expect(userMessages).toHaveCount(12)
  await expect(lastOutput).toContainText('Answer 12.')

  // The chat opens at its last message.
  await checkTranscriptAtBottom(Command, Locator)
  await expect(jump).toHaveCount(0)
}
