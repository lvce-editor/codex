import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, permissionRequestEvents, submitPrompt, successResult, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-card-path'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      successResult('Added multiply to math.js.'),
    ],
  })
  await submitPrompt(Command, 'Add multiply to math.js')

  const card = Locator('.ClaudePermission')
  const title = Locator('.ClaudePermissionTitle')
  const path = Locator('.ClaudePermissionPath')
  const header = Locator('.ClaudePermissionHeader')
  const added = Locator('.ClaudePermissionAdded')
  const removed = Locator('.ClaudePermissionRemoved')

  // The card names the file by its name, and shows its absolute path below.
  await expect(card).toBeVisible()
  await expect(title).toHaveText('Make this edit to math.js?')
  await expect(header).toContainText('/test/math.js')
  await expect(path).toHaveText('/test/math.js')
  await expect(added).toHaveText('+1')
  await expect(removed).toHaveText('-0')

  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
}
