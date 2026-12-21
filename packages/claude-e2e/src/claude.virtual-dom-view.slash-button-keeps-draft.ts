import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-button-keeps-draft'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const permissionMenu = Locator('.ClaudePermissionMenu')
  const userMessages = Locator('.ClaudeUserMessage')

  await focusPrompt(Command)
  await setPrompt(Command, 'hello')
  await expect(menu).toHaveCount(0)

  // With a draft, the / button opens the menu with all its items, and the
  // draft stays as it is.
  await clickButton(Command, 'toggleSlashMenu')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(19)
  await expect(selected).toHaveText('Attach file')
  await expect(input).toHaveValue('hello')

  // Escape closes the menu and keeps the draft.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('hello')

  // Typing closes a menu that the button opened.
  await clickButton(Command, 'toggleSlashMenu')
  await expect(menu).toBeVisible()
  await setPrompt(Command, 'hello!')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('hello!')

  // Running a command keeps the draft and nothing is sent: Modes opens the Mode menu.
  await clickButton(Command, 'toggleSlashMenu')
  await expect(menu).toBeVisible()
  await clickButton(Command, 'slash:modes')
  await expect(menu).toHaveCount(0)
  await expect(permissionMenu).toBeVisible()
  await expect(input).toHaveValue('hello!')
  await expect(userMessages).toHaveCount(0)
}
