import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-in-prompt'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const button = Locator('.ClaudePermissionButton')
  const input = Locator('.ClaudeInput')
  try {
    await Command.executeExtensionCommand('claude.newChat')
    await expect(input).toBeFocused()
    // The view learns about the focus a moment after the DOM does, so the
    // prompt is focused explicitly as in shift-tab-running.
    await focusPrompt(Command)
    await expect(button).toHaveText('Auto')

    // With the prompt focused, Shift+Tab advances the mode by exactly one step.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Manual')
    await expect(input).toBeFocused()
  } finally {
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:manual')
  }
}
