import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-with-text'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const button = Locator('.ClaudePermissionButton')
  const input = Locator('.ClaudeInput')
  try {
    // A new chat focuses the prompt.
    await Command.executeExtensionCommand('claude.newChat')
    await expect(input).toBeFocused()
    await setPrompt(Command, 'Add a multiply function')
    await expect(input).toHaveValue('Add a multiply function')

    // Shift+Tab switches the mode without changing the typed prompt.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Manual')
    await expect(input).toHaveValue('Add a multiply function')
    await expect(input).toBeFocused()

    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Accept edits')
    await expect(input).toHaveValue('Add a multiply function')
    await expect(input).toBeFocused()

    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Plan')
    await expect(input).toHaveValue('Add a multiply function')
  } finally {
    await setPrompt(Command, '')
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:manual')
  }
}
