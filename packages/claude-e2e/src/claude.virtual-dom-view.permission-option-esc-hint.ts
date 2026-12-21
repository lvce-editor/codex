import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { permissionRequestEvents, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-option-esc-hint'

export const test: Test = async ({ Command, expect, Locator }) => {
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
  const options = Locator('.ClaudePermissionOption')
  const hints = Locator('.ClaudePermissionOptionHint')
  const yes = options.nth(0)
  const denyOption = options.nth(2)
  const denyHint = denyOption.locator('.ClaudePermissionOptionHint')
  const yesHint = yes.locator('.ClaudePermissionOptionHint')

  await expect(card).toBeVisible()
  // Only No has a hint: Esc, which chooses it. The other choices show no number.
  await expect(hints).toHaveCount(1)
  await expect(denyOption).toHaveText('NoEsc')
  await expect(denyHint).toHaveText('Esc')
  await expect(yesHint).toHaveCount(0)
}
