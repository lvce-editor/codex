import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-fork-new-chat'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const firstOutput = outputs.nth(0)
  const followUpOutput = outputs.nth(1)
  const statuses = Locator('.ClaudeRunStatus')
  const input = Locator('.ClaudeInput')
  const info = Locator('.ClaudeInfoMessage')
  const historyItems = Locator('.ClaudeHistoryItem')

  await submitPrompt(Command, 'First question')
  await expect(statuses).toHaveText('')
  await expect(firstOutput).toHaveText('Mock Claude received: First question')

  // Like the Claude Code VS Code extension, /fork opens a copy of the
  // conversation in a new chat instead of sending /fork to the CLI.
  await submitPrompt(Command, '/fork')
  await expect(info).toHaveText('Forked the conversation into a new chat.')
  await expect(userMessages).toHaveCount(1)
  await expect(userMessages).toHaveText('First question')
  await expect(outputs).toHaveCount(1)
  await expect(firstOutput).toHaveText('Mock Claude received: First question')
  await expect(input).toHaveValue('')

  // The next prompt continues the conversation in a new session.
  await submitPrompt(Command, 'Follow-up')
  await expect(outputs).toHaveCount(2)
  await expect(followUpOutput).toHaveText('[forked session-42 at mock-reply-mock-prompt-1] Mock Claude received: Follow-up')

  // The chat that was forked stays in the session history.
  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(2)
}
