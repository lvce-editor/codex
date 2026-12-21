import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-click-prompt-closes'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const history = Locator('.ClaudeHistory')

  await clickButton(Command, 'toggleHistory')
  await expect(history).toBeVisible()

  // Clicking the prompt moves the focus there, so the session history closes
  // and typed text does not go to a prompt hidden behind it.
  await focusPrompt(Command)
  await expect(history).toHaveCount(0)
}
