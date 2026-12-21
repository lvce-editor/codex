import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { permissionRequestEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-option-selected-filled'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      ...textEvents('Added multiply to math.js.', 'mock-message-2'),
      successResult('Added multiply to math.js.'),
    ],
  })
  await submitPrompt(Command, 'Add multiply to math.js')

  const card = Locator('.ClaudePermission')
  const yes = Locator('.ClaudePermissionOption').nth(0)
  const allowAll = Locator('.ClaudePermissionOption').nth(1)

  await expect(card).toBeFocused()
  // Yes is the chosen option at first and is drawn as a filled button, while the
  // other options have no background.
  await expect(yes).toHaveClass('ClaudePermissionOptionFocused')
  await expect(yes).toHaveCSS('background-color', 'rgb(14, 99, 156)')
  await expect(allowAll).toHaveClass('ClaudePermissionOption')
  await expect(allowAll).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')

  // The arrow key moves the filled button to the next option.
  await KeyBoard.press('ArrowDown')
  await expect(allowAll).toHaveClass('ClaudePermissionOptionFocused')
  await expect(allowAll).toHaveCSS('background-color', 'rgb(14, 99, 156)')
  await expect(yes).toHaveClass('ClaudePermissionOption')
  await expect(yes).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
}
