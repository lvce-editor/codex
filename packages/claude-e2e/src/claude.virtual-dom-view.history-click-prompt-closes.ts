import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-click-prompt-closes'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const history = Locator('.ClaudeHistory')

  await clickButton(Command, 'toggleHistory')
  await expect(history).toBeVisible()

  // Clicking the prompt closes the session history, so typed text does not go
  // to a prompt hidden behind it.
  await clickButton(Command, 'prompt')
  await expect(history).toHaveCount(0)
}
