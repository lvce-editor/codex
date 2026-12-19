import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  focusPermissionFeedback,
  permissionDeniedText,
  permissionRequestEvents,
  setPermissionFeedback,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-feedback-escape'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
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
  const feedback = Locator('.ClaudePermissionFeedback')
  const send = Locator('.ClaudePermissionFeedbackSend')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  await expect(card).toBeVisible()
  await focusPermissionFeedback(Command)
  await setPermissionFeedback(Command, 'Create a new file instead')
  await expect(send).toBeVisible()

  // Escape in the field clears it and keeps the card open, without a response.
  await KeyBoard.press('Escape')
  await expect(feedback).toHaveValue('')
  await expect(send).toHaveCount(0)
  await expect(card).toBeVisible()
  await expect(result).toHaveCount(0)

  // The card still takes the answer: No denies the edit.
  await clickButton(Command, 'permissionOption:deny')
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText(permissionDeniedText)
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(transcript).toContainText('I will leave math.js unchanged.')
  await expect(status).toHaveText('')
}
