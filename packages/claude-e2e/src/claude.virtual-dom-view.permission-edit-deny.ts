import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  permissionDeniedText,
  permissionRequestEvents,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-edit-deny'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      ...textEvents('I will leave math.js unchanged.', 'mock-message-2'),
      successResult('I will leave math.js unchanged.'),
    ],
  })
  await submitPrompt(Command, 'Add multiply to math.js')

  const card = Locator('.ClaudePermission')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  await expect(card).toBeVisible()
  await clickButton(Command, 'permissionOption:deny')

  // The tool shows that it was denied, and the turn ends with Claude's reply.
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText(permissionDeniedText)
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(transcript).toContainText('I will leave math.js unchanged.')
  await expect(status).toHaveText('')
}
