import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.history-escape-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const prompt = Locator('.ClaudeInput')
  const history = Locator('.ClaudeHistory')

  await clickButton(Command, 'toggleHistory')
  await expect(history).toBeVisible()

  // Without a filter, Escape closes the session history and the prompt gets the focus.
  await KeyBoard.press('Escape')
  await expect(history).toHaveCount(0)
  await expect(prompt).toBeFocused()
}
