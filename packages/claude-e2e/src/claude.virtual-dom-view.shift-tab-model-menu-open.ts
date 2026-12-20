import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-model-menu-open'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const button = Locator('.ClaudePermissionButton')
  const menu = Locator('.ClaudeModelMenu')
  try {
    await Command.executeExtensionCommand('claude.newChat')
    await expect(button).toHaveText('Auto')
    await clickButton(Command, 'toggleModelMenu')
    await expect(menu).toBeVisible()

    // With the model menu open, Shift+Tab does not change the mode.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Auto')
    await expect(menu).toBeVisible()
  } finally {
    await clickButton(Command, 'toggleModelMenu')
  }
}
