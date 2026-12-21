import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.shift-tab-outside-prompt'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, TitleBarMenuBar }) => {
  await useMockDataAndShowClaude(Command)
  const button = Locator('.ClaudePermissionButton')
  const input = Locator('.ClaudeInput')
  const activeTitleBarEntry = Locator('#TitleBarEntryActive')
  await Command.executeExtensionCommand('claude.newChat')
  await expect(input).toBeFocused()
  await expect(button).toHaveText('Auto')

  // The first entry of the title bar menu, outside of the Claude view, has the
  // focus. Shift+Tab does not change the mode.
  await TitleBarMenuBar.focusFirst()
  await expect(activeTitleBarEntry).toHaveText('File')
  await KeyBoard.press('Shift+Tab')
  await expect(button).toHaveText('Auto')
  await expect(button).toHaveClass('ClaudePermissionButton-auto')
}
