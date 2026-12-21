import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-cycles'

export const test: Test = async ({ ColorTheme, Command, expect, KeyBoard, Locator }) => {
  // An earlier test on the same page can leave another color theme active.
  await ColorTheme.setColorTheme('slime')
  await useMockDataAndShowClaude(Command)
  const button = Locator('.ClaudePermissionButton')
  const input = Locator('.ClaudeInput')
  const composer = Locator('.ClaudeComposer')
  // The colors of the default Slime theme.
  const claudeAccent = 'rgb(198, 97, 63)'
  const foreground = 'rgb(156, 162, 160)'
  const focusBorder = 'rgb(61, 82, 82)'
  const errorForeground = 'rgb(244, 135, 113)'
  try {
    await expect(button).toHaveText('Auto')
    // A new chat focuses the prompt.
    await Command.executeExtensionCommand('claude.newChat')
    await expect(input).toBeFocused()
    // The view learns about the focus a moment after the DOM does, so the
    // prompt is focused explicitly as in shift-tab-running.
    await focusPrompt(Command)

    // Like the Claude Code VS Code extension, Shift+Tab in the prompt switches
    // to the next mode, the button takes the accent of the mode and the
    // outline of the focused prompt takes the color of the mode.
    // Auto is the default mode, so the first mode is Manual.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Manual')
    await expect(button).toHaveClass('ClaudePermissionButton-manual')
    await expect(composer).toHaveClass('ClaudeComposer-manual')
    await expect(composer).toHaveCSS('border-left-color', claudeAccent)
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Accept edits')
    await expect(button).toHaveClass('ClaudePermissionButton-acceptEdits')
    await expect(composer).toHaveClass('ClaudeComposer-acceptEdits')
    await expect(composer).toHaveCSS('border-left-color', foreground)
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Plan')
    await expect(button).toHaveClass('ClaudePermissionButton-plan')
    await expect(composer).toHaveClass('ClaudeComposer-plan')
    await expect(composer).toHaveCSS('border-left-color', focusBorder)

    // After the last mode, it starts again with the first one.
    await KeyBoard.press('Shift+Tab')
    await expect(button).toHaveText('Auto')
    await expect(button).toHaveClass('ClaudePermissionButton-auto')
    await expect(composer).toHaveClass('ClaudeComposer-auto')
    await expect(composer).toHaveCSS('border-left-color', errorForeground)

    // The prompt keeps the focus.
    await expect(input).toBeFocused()
  } finally {
    await clickButton(Command, 'togglePermissionMenu')
    await clickButton(Command, 'permission:manual')
  }
}
