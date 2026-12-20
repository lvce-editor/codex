import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  focusPermissionFeedback,
  permissionFeedbackText,
  permissionRequestEvents,
  setPermissionFeedback,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-feedback-sends-message'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...permissionRequestEvents('tool-1', 'Edit', {
        file_path: '/test/math.js',
        new_string: 'export const multiply = (a, b) => a * b',
        old_string: '',
      }),
      ...textEvents('I will write multiply to a new file.', 'mock-message-2'),
      successResult('I will write multiply to a new file.'),
    ],
  })
  await submitPrompt(Command, 'Add multiply to math.js')

  const card = Locator('.ClaudePermission')
  const send = Locator('.ClaudePermissionFeedbackSend')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  await expect(card).toBeVisible()
  await focusPermissionFeedback(Command)
  await setPermissionFeedback(Command, 'use a new file instead')
  await expect(send).toBeVisible()

  // Enter denies the edit with the typed text, and Claude's next text appears.
  await KeyBoard.press('Enter')
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText(permissionFeedbackText('use a new file instead'))
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(transcript).toContainText('I will write multiply to a new file.')
  await expect(status).toHaveText('')
}
