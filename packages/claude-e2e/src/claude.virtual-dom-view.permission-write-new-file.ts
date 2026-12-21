import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, permissionRequestEvents, submitPrompt, successResult, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-write-new-file'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Write', {
        content: 'export const multiply = (a, b) => a * b\nexport const add = (a, b) => a + b',
        file_path: '/test/new-math.js',
      }),
      successResult('Created new-math.js.'),
    ],
  })
  await submitPrompt(Command, 'Create new-math.js')

  const card = Locator('.ClaudePermission')
  const title = Locator('.ClaudePermissionTitle')
  const added = Locator('.ClaudePermissionAdded')
  const removed = Locator('.ClaudePermissionRemoved')
  const addedLines = Locator('.ClaudePermissionLineAdded')
  const tool = Locator('.ClaudeToolCall').nth(0)

  await expect(card).toBeVisible()
  await expect(title).toHaveText('Make this edit to new-math.js?')
  // Every line of a new file is shown as added.
  await expect(added).toHaveText('+2')
  await expect(removed).toHaveText('-0')
  await expect(addedLines).toHaveCount(2)
  // A new file has no unchanged line above the change, so there is no context.
  const contextLines = Locator('.ClaudePermissionLineContext')
  await expect(contextLines).toHaveCount(0)
  const secondLine = addedLines.nth(1)
  await expect(secondLine).toContainText('export const add')

  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  // A Write shows the new content instead of its result text.
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
