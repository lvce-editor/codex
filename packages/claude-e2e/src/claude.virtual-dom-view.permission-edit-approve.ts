import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  permissionRequestEvents,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-edit-approve'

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
  const title = Locator('.ClaudePermissionTitle')
  const added = Locator('.ClaudePermissionAdded')
  const addedLine = Locator('.ClaudePermissionLineAdded')
  const firstOption = Locator('.ClaudePermissionOption').nth(0)
  const tool = Locator('.ClaudeToolCall').nth(0)
  const addedDiffLine = tool.locator('.ClaudeEditAdded')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  // The card shows the file, the added lines and the choices.
  await expect(card).toBeVisible()
  await expect(title).toHaveText('Make this edit to math.js?')
  await expect(added).toHaveText('+1')
  await expect(addedLine).toContainText('export const multiply')
  await expect(firstOption).toHaveText('1Yes')

  // Yes runs the tool, which shows its diff, and Claude answers.
  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  await expect(addedDiffLine).toHaveText('export const multiply = (a, b) => a * b')
  await expect(transcript).toContainText('Added multiply to math.js.')
  await expect(status).toHaveText('')
}
