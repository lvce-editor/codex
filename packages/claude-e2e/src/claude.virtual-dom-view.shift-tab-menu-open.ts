import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-menu-open'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const button = Locator('.ClaudePermissionButton')
  const menu = Locator('.ClaudePermissionMenu')
  const selected = Locator('.ClaudePermissionItemSelected .ClaudePermissionItemLabel')
  const checked = Locator('.ClaudePermissionItemChecked .ClaudePermissionItemLabel')
  try {
    await clickButton(Command, 'togglePermissionMenu')
    await expect(menu).toBeVisible()
    await expect(selected).toHaveText('Manual')

    // With the Mode menu open, Shift+Tab switches the mode once and the menu
    // highlights the new mode.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Accept edits')
    await expect(menu).toBeVisible()
    await expect(checked).toHaveText('Accept edits')
    await expect(selected).toHaveText('Accept edits')

    // The arrow keys of the menu move the highlight without changing the mode.
    await KeyBoard.press('ArrowDown')
    await expect(selected).toHaveText('Plan')
    await expect(checked).toHaveText('Accept edits')
    await expect(button).toHaveText('Accept edits')

    // Enter chooses the highlighted mode and closes the menu.
    await KeyBoard.press('Enter')
    await expect(menu).toHaveCount(0)
    await expect(button).toHaveText('Plan')

    // With the menu closed, Shift+Tab still switches one mode at a time.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Auto')
  } finally {
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:manual')
  }
}
