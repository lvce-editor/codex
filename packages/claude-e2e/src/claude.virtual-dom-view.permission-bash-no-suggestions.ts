import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  bashPermissionEvents,
  clickButton,
  permissionFeedbackText,
  setPermissionFeedback,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.permission-bash-no-suggestions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      // The request has no permission_suggestions.
      ...bashPermissionEvents('tool-1', 'git push --force', 'Force push the branch'),
      ...textEvents('I will create a new branch instead.', 'mock-message-2'),
      successResult('I will create a new branch instead.'),
    ],
  })
  await submitPrompt(Command, 'Push my changes')

  const card = Locator('.ClaudePermission')
  const options = Locator('.ClaudePermissionOption')
  const yes = options.nth(0)
  const no = options.nth(1)
  const feedback = Locator('.ClaudePermissionFeedback')
  const send = Locator('.ClaudePermissionFeedbackSend')
  const tool = Locator('.ClaudeToolCall').nth(0)
  const result = tool.locator('.ClaudeToolResult')
  const transcript = Locator('.ClaudeTranscript')
  const status = Locator('.ClaudeRunStatus')

  // Only Yes, No and "Tell Claude what to do instead" are offered.
  await expect(card).toBeVisible()
  await expect(options).toHaveCount(2)
  await expect(yes).toHaveText('Yes')
  await expect(no).toHaveText('NoEsc')
  await expect(feedback).toHaveAttribute('placeholder', 'Tell Claude what to do instead')
  await expect(send).toHaveCount(0)

  // Telling Claude what to do instead denies the command with the feedback.
  await setPermissionFeedback(Command, 'Create a new branch instead.')
  await expect(send).toBeVisible()
  await clickButton(Command, 'sendPermissionFeedback')
  await expect(card).toHaveCount(0)
  await expect(result).toHaveText(permissionFeedbackText('Create a new branch instead.'))
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(transcript).toContainText('I will create a new branch instead.')
  await expect(status).toHaveText('')
}
