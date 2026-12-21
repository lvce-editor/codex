import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.reopen-closed-session-shortcut'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, Settings }) => {
  await Settings.update({ 'claude.enableReopenClosedSessionShortcut': true })
  try {
    await useMockDataAndShowClaude(Command)
    const userMessages = Locator('.ClaudeUserMessageText')
    const outputs = Locator('.ClaudeAssistantText')
    const emptyTitle = Locator('.ClaudeEmptyTitle')

    await submitPrompt(Command, 'Closed chat')
    await expect(outputs).toHaveText('Mock Claude received: Closed chat')
    await Command.executeExtensionCommand('claude.newChat')
    await expect(emptyTitle).toBeVisible()

    // With claude.enableReopenClosedSessionShortcut, Ctrl+Shift+T reopens it.
    await focusPrompt(Command)
    await KeyBoard.press('Control+Shift+T')
    await expect(userMessages).toHaveText('Closed chat')
    await expect(outputs).toHaveText('Mock Claude received: Closed chat')
  } finally {
    await Settings.update({ 'claude.enableReopenClosedSessionShortcut': false })
  }
}
