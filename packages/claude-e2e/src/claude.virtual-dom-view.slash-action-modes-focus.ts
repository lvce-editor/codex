import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, typeKeys, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-action-modes-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const slashMenu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const modeMenu = Locator('.ClaudePermissionMenu')

  // The real focus of the prompt, which the keys need. With the reused test
  // page, the prompt can already have the focus, so the view also gets the
  // focus event.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()
  await focusPrompt(Command)
  await typeKeys(Command, KeyBoard, Locator, '/modes')
  await expect(selected).toHaveText('Modes')

  // Enter runs Modes: the Mode menu opens with the focus.
  await KeyBoard.press('Enter')
  await expect(slashMenu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(modeMenu).toBeVisible()
  await expect(modeMenu).toBeFocused()

  // Escape closes the Mode menu and returns the focus to the prompt.
  await KeyBoard.press('Escape')
  await expect(modeMenu).toHaveCount(0)
  await expect(input).toBeFocused()
  await typeKeys(Command, KeyBoard, Locator, 'h')
  await expect(input).toHaveValue('h')
}
