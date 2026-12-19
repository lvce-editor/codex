import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  permissionRequestEvents,
  selectPermissionMode,
  submitPrompt,
  successResult,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-edit-allow-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      // After "allow all edits this session", the CLI runs the next edit
      // without asking for the permission.
      ...toolUseEvents('tool-2', 'Edit', {
        file_path: '/test/math.test.js',
        new_string: 'test("multiply", () => {})',
        old_string: '',
      }),
      toolResultEvent('tool-2', 'Done.'),
      successResult('Added multiply and its test.'),
    ],
  })
  const modeButton = Locator('.ClaudePermissionButton')
  try {
    await submitPrompt(Command, 'Add multiply to math.js')

    const card = Locator('.ClaudePermission')
    const firstResult = Locator('.ClaudeToolCall').nth(0).locator('.ClaudeToolResult')
    const secondResult = Locator('.ClaudeToolCall').nth(1).locator('.ClaudeToolResult')

    await expect(card).toBeVisible()
    await clickButton(Command, 'permissionOption:allowAll')

    // The mode switches to Accept edits, and the second edit shows no card.
    await expect(card).toHaveCount(0)
    await expect(modeButton).toHaveText('Accept edits')
    await expect(firstResult).toHaveText('Done.')
    await expect(secondResult).toHaveText('Done.')
    await expect(card).toHaveCount(0)
  } finally {
    await selectPermissionMode(Command, 'manual')
  }
}
