import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setFeedbackDialogText, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.feedback-dialog-empty-send'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
  })

  const dialog = Locator('.ClaudeFeedbackDialog')
  const field = Locator('.ClaudeFeedbackInput')
  const send = Locator('.ClaudeFeedbackSend')
  const userMessage = Locator('.ClaudeUserMessage')

  await focusPrompt(Command)
  await setPrompt(Command, '/feedback')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()

  // Send is disabled while the text field is empty.
  await expect(send).toHaveJSProperty('disabled', true)

  // Whitespace alone does not count as feedback.
  await setFeedbackDialogText(Command, ' '.repeat(3))
  await expect(send).toHaveJSProperty('disabled', true)

  // Enabled once text is entered.
  await setFeedbackDialogText(Command, 'The dialog is too narrow')
  await expect(field).toHaveValue('The dialog is too narrow')
  await expect(send).toHaveJSProperty('disabled', false)
  await expect(userMessage).toHaveCount(0)
}
