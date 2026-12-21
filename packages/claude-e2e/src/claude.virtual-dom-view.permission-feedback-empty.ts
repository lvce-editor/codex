import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  bashPermissionEvents,
  clickButton,
  focusPermissionFeedback,
  setPermissionFeedback,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-feedback-empty'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...bashPermissionEvents('tool-1', 'git status', 'Show the working tree status'),
      toolResultEvent('tool-1', 'On branch main'),
      ...textEvents('The working tree is clean.', 'mock-message-2'),
      successResult('The working tree is clean.'),
    ],
  })
  await submitPrompt(Command, 'Show the git status')

  const card = Locator('.ClaudePermission')
  const feedback = Locator('.ClaudePermissionFeedback')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')

  await expect(card).toBeVisible()
  await focusPermissionFeedback(Command)

  // Enter on an empty field sends nothing, and the card stays open.
  await KeyBoard.press('Enter')
  await expect(card).toBeVisible()
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(result).toHaveCount(0)

  // Whitespace only is empty too.
  await setPermissionFeedback(Command, ' '.repeat(3))
  await KeyBoard.press('Enter')
  await expect(card).toBeVisible()
  await expect(result).toHaveCount(0)

  // The card still answers normally: Yes runs the command.
  await clickButton(Command, 'permissionOption:allow')
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText('On branch main')
  await expect(feedback).toHaveCount(0)
}
