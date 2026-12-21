import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { permissionRequestEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-option-labels'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      // In manual mode the CLI asks for the permission to edit.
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
  const options = Locator('.ClaudePermissionOption')
  const yes = options.nth(0)
  const allowAll = options.nth(1)
  const no = options.nth(2)

  // The edit card offers Yes, allow all edits and deletes this session, and No,
  // like the "Make this edit?" card of the Claude Code VS Code extension.
  await expect(card).toBeVisible()
  await expect(options).toHaveCount(3)
  await expect(yes).toHaveText('Yes')
  await expect(allowAll).toHaveText('Yes, allow all edits and deletes this session')
  await expect(no).toHaveText('NoEsc')
}
