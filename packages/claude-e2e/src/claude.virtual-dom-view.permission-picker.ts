import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-picker'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const composer = Locator('.ClaudeComposer')
  const button = Locator('.ClaudePermissionButton')
  const menu = Locator('.ClaudePermissionMenu')
  const selected = Locator('.ClaudePermissionItemSelected .ClaudePermissionItemLabel')
  const checked = Locator('.ClaudePermissionItemChecked .ClaudePermissionItemLabel')
  const title = Locator('.ClaudePermissionMenuTitle')
  const hint = Locator('.ClaudePermissionMenuHint')
  const acceptEdits = Locator('#ClaudePermissionItem-acceptEdits .ClaudePermissionItemLabel')
  const popup = Locator('.ClaudeComposerPopup')
  const menuInPopup = Locator('.ClaudeComposerPopup .ClaudePermissionMenu')
  await expect(button).toHaveText('Auto')

  await clickButton(Command, 'togglePermissionMenu')
  await expect(menu).toBeVisible()
  // Like the Mode menu of the Claude Code VS Code extension, the menu floats
  // above the composer, in the layer of the menus, instead of growing the
  // composer or covering the prompt.
  await expect(popup).toHaveCSS('position', 'absolute')
  await expect(menuInPopup).toBeVisible()
  await expect(composer).toHaveCSS('position', 'relative')
  await expect(composer).toHaveCSS('overflow', 'visible')
  await expect(title).toHaveText('Mode')
  await expect(hint).toHaveAttribute('aria-label', 'Shift+Tab to switch')
  await expect(acceptEdits).toHaveText('Accept edits')
  // The current mode is highlighted and checked when the menu opens.
  await expect(selected).toHaveText('Auto')
  await expect(checked).toHaveText('Auto')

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

  await clickButton(Command, 'togglePermissionMenu')
  await clickButton(Command, 'permission:acceptEdits')
  await expect(button).toHaveText('Accept edits')
}
