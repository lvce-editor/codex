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

export const name = 'claude.virtual-dom-view.permission-card-collapse'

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
  const toggle = Locator('.ClaudePermissionDiffToggle')
  const diff = Locator('.ClaudePermissionDiff')
  const addedLine = Locator('.ClaudePermissionLineAdded')
  const path = Locator('.ClaudePermissionPath')
  const firstOption = Locator('.ClaudePermissionOption').nth(0)
  const tool = Locator('.ClaudeToolCall').nth(0)
  const addedDiffLine = tool.locator('.ClaudeEditAdded')
  const transcript = Locator('.ClaudeTranscript')

  // The diff is shown at first, and the chevron says that it can be hidden.
  await expect(card).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(diff).toHaveCount(1)
  await expect(addedLine).toContainText('export const multiply')

  // Collapsing hides the diff, but the path and the choices stay.
  await clickButton(Command, 'permissionDiff:toggle')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(diff).toHaveCount(0)
  await expect(path).toHaveText('/test/math.js')
  await expect(firstOption).toHaveText('1Yes')

  // Expanding shows the diff again.
  await clickButton(Command, 'permissionDiff:toggle')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(diff).toHaveCount(1)
  await expect(addedLine).toContainText('export const multiply')

  // Yes still answers the request while the diff is collapsed.
  await clickButton(Command, 'permissionDiff:toggle')
  await expect(diff).toHaveCount(0)
  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  await expect(addedDiffLine).toHaveText('export const multiply = (a, b) => a * b')
  await expect(transcript).toContainText('Added multiply to math.js.')
}
