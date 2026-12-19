import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-cycles'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const button = Locator('.ClaudePermissionButton')
  const input = Locator('.ClaudeInput')
  try {
    await expect(button).toHaveText('Auto')
    // A new chat focuses the prompt.
    await Command.executeExtensionCommand('claude.newChat')
    await expect(input).toBeFocused()

    // Like the Claude Code VS Code extension, Shift+Tab in the prompt switches
    // to the next mode, and the button takes the accent of the mode.
    // Auto is the default mode, so the first mode is Manual.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Manual')
    await expect(button).toHaveClass('ClaudePermissionButton-manual')
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Accept edits')
    await expect(button).toHaveClass('ClaudePermissionButton-acceptEdits')
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Plan')
    await expect(button).toHaveClass('ClaudePermissionButton-plan')

    // After the last mode, it starts again with the first one.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Auto')
    await expect(button).toHaveClass('ClaudePermissionButton-auto')

    // The prompt keeps the focus.
    await expect(input).toBeFocused()
  } finally {
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:manual')
  }
}
