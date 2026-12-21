import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.add-menu-escape-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeAddMenu')

  await clickButton(Command, 'toggleAddMenu')
  await expect(menu).toBeVisible()

  // Escape closes the add menu and moves the focus to the prompt, not to the add button.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(prompt).toBeFocused()
}
