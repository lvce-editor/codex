import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, mockOutputStyles, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.output-style-pick'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { outputStyle: 'default', outputStyles: mockOutputStyles })

  const menu = Locator('.ClaudeOutputStyleMenu')
  const checked = Locator('.ClaudeOutputStyleItemChecked .ClaudeOutputStyleItemLabel')
  const output = Locator('.ClaudeAssistantText')

  await focusPrompt(Command)
  await setPrompt(Command, '/output-style')
  await KeyBoard.press('Enter')
  await expect(menu).toBeVisible()

  // Choosing Explanatory closes the menu, and the next request uses it.
  await clickButton(Command, 'outputStyle:Explanatory')
  await expect(menu).toHaveCount(0)
  await submitPrompt(Command, 'Say hello.')
  await expect(output).toContainText('Output style: Explanatory.')

  // Reopening the menu shows Explanatory checked.
  await focusPrompt(Command)
  await setPrompt(Command, '/output-style')
  await KeyBoard.press('Enter')
  await expect(menu).toBeVisible()
  await expect(checked).toHaveText('Explanatory')
}
