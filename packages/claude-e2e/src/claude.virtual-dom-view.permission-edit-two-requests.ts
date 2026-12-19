import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  permissionDeniedText,
  permissionRequestEvents,
  submitPrompt,
  successResult,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-edit-two-requests'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', { file_path: '/test/a.js', new_string: 'b', old_string: 'a' }, 'mock-permission-request-1'),
      ...permissionRequestEvents('tool-2', 'Edit', { file_path: '/test/b.js', new_string: 'd', old_string: 'c' }, 'mock-permission-request-2'),
      successResult('Edited both files.'),
    ],
  })
  await submitPrompt(Command, 'Edit a.js and b.js')

  const card = Locator('.ClaudePermission')
  const title = Locator('.ClaudePermissionTitle')
  const firstResult = Locator('.ClaudeToolCall').nth(0).locator('.ClaudeToolResult')
  const secondResult = Locator('.ClaudeToolCall').nth(1).locator('.ClaudeToolResult')

  // The requests are shown one after the other.
  await expect(title).toHaveText('Make this edit to a.js?')
  await clickButton(Command, 'permissionOption:allow')
  await expect(title).toHaveText('Make this edit to b.js?')
  await clickButton(Command, 'permissionOption:deny')

  await expect(card).toHaveCount(0)
  await expect(firstResult).toHaveText('Done.')
  await expect(secondResult).toHaveText(permissionDeniedText)
}
