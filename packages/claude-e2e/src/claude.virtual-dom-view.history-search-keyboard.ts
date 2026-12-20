import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusHistorySearch, searchableSessions, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-search-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessions: searchableSessions })
  const history = Locator('.ClaudeHistory')
  const selected = Locator('.ClaudeHistoryItemSelected .ClaudeHistoryItemTitle')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const followUpOutput = outputs.nth(1)

  await clickButton(Command, 'toggleHistory')
  await focusHistorySearch(Command)
  // The search field takes the focus when the history opens. Wait for it, so
  // that the key presses below do not race with the focus moving to it.
  const historyFilter = Locator('[name="historyFilter"]')
  await expect(historyFilter).toBeFocused()
  // The open chat, which is empty, is listed first and highlighted when the history opens.
  await expect(selected).toHaveText('Untitled')

  // The arrow keys move the highlight and stop at the last session.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Fix flaky login')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('README outline')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Sum an array')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Sum an array')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('README outline')

  // Enter resumes the highlighted session and closes the history.
  await KeyBoard.press('Enter')
  await expect(history).toHaveCount(0)
  await expect(userMessages).toHaveText('README outline')
  await expect(outputs).toHaveText('It has an outline.')

  // A follow-up prompt resumes the Claude session of that saved session.
  await submitPrompt(Command, 'Follow-up')
  await expect(outputs).toHaveCount(2)
  await expect(followUpOutput).toHaveText('[resumed search-outline] Mock Claude received: Follow-up')
}
