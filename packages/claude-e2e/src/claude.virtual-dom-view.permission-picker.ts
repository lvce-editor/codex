import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-picker'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const button = Locator('.ClaudePermissionButton')
  const menu = Locator('.ClaudePermissionMenu')
  const selected = Locator(
    '.ClaudePermissionItemSelected .ClaudePermissionItemLabel',
  )
  const checked = Locator(
    '.ClaudePermissionItemChecked .ClaudePermissionItemLabel',
  )
  await expect(button).toHaveText('Manual')

  await clickButton(Command, 'togglePermissionMenu')
  await expect(menu).toBeVisible()
  // The current mode is highlighted and checked when the menu opens.
  await expect(selected).toHaveText('Manual')
  await expect(checked).toHaveText('Manual')

  // Choosing a mode closes the menu and updates the button.
  await clickButton(Command, 'permission:plan')
  await expect(menu).toHaveCount(0)
  await expect(button).toHaveText('Plan')

  // Toggling the button again opens the menu on the chosen mode.
  await clickButton(Command, 'togglePermissionMenu')
  await expect(menu).toBeVisible()
  await expect(checked).toHaveText('Plan')
  await expect(selected).toHaveText('Plan')

  // Toggling the button closes the menu without changing the mode.
  await clickButton(Command, 'togglePermissionMenu')
  await expect(menu).toHaveCount(0)
  await expect(button).toHaveText('Plan')

  await clickButton(Command, 'togglePermissionMenu')
  await clickButton(Command, 'permission:auto')
  await expect(button).toHaveText('Auto')
}
