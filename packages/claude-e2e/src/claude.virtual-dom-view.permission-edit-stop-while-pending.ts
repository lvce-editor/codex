import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, permissionRequestEvents, submitPrompt, successResult, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-edit-stop-while-pending'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      successResult('Done.'),
    ],
  })
  await submitPrompt(Command, 'Add multiply to math.js')

  const card = Locator('.ClaudePermission')
  const toolResult = Locator('.ClaudeToolCall').nth(0).locator('.ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')

  await expect(card).toBeVisible()
  // While Claude waits for the permission, no spinner and timer run.
  await expect(status).toHaveCount(0)

  // Stopping Claude closes the card and answers nothing more, so the tool gets
  // no result.
  await clickButton(Command, 'stop')
  await expect(card).toHaveCount(0)
  await expect(status).toHaveText('Stopped')
  await expect(toolResult).toHaveCount(0)
}
