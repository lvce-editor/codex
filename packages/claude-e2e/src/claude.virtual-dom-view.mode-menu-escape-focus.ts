import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mode-menu-escape-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudePermissionMenu')

  await clickButton(Command, 'togglePermissionMenu')
  await expect(menu).toBeVisible()

  // Escape closes the Mode menu and moves the focus to the prompt, not to the Mode button.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(prompt).toBeFocused()
}
