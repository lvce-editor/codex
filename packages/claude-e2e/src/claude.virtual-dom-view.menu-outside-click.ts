import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.menu-outside-click'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const backdrop = Locator('.ClaudeMenuBackdrop')
  const permissionButton = Locator('.ClaudePermissionButton')
  const permissionMenu = Locator('.ClaudePermissionMenu')
  const modelMenu = Locator('.ClaudeModelMenu')
  const addMenu = Locator('.ClaudeAddMenu')
  // Without an open menu, the view has no backdrop, so the transcript scrolls as usual.
  await expect(backdrop).toHaveCount(0)

  // A click outside of the Mode picker closes it and keeps the current mode.
  await clickButton(Command, 'togglePermissionMenu')
  await expect(permissionMenu).toBeVisible()
  await expect(backdrop).toHaveCount(1)
  await clickButton(Command, 'closeMenus')
  await expect(permissionMenu).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)
  await expect(permissionButton).toHaveText('Manual')

  // Escape closes the Mode picker too, and keeps the current mode.
  await clickButton(Command, 'togglePermissionMenu')
  await expect(permissionMenu).toBeVisible()
  await KeyBoard.press('Escape')
  await expect(permissionMenu).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)
  await expect(permissionButton).toHaveText('Manual')

  // A click outside of the Model menu closes it.
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toBeVisible()
  await expect(backdrop).toHaveCount(1)
  await clickButton(Command, 'closeMenus')
  await expect(modelMenu).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)

  // Escape closes the add menu.
  await clickButton(Command, 'toggleAddMenu')
  await expect(addMenu).toBeVisible()
  await KeyBoard.press('Escape')
  await expect(addMenu).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)

  // Opening a menu while another is open switches to it, and the outside click closes the last one.
  await clickButton(Command, 'togglePermissionMenu')
  await clickButton(Command, 'toggleModelMenu')
  await expect(permissionMenu).toHaveCount(0)
  await expect(modelMenu).toBeVisible()
  await clickButton(Command, 'closeMenus')
  await expect(modelMenu).toHaveCount(0)
  await expect(backdrop).toHaveCount(0)
}
