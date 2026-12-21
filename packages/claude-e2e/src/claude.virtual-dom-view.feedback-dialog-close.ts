import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setFeedbackDialogText, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.feedback-dialog-close'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
  })

  const input = Locator('.ClaudeInput')
  const dialog = Locator('.ClaudeFeedbackDialog')
  const field = Locator('.ClaudeFeedbackInput')
  const userMessage = Locator('.ClaudeUserMessage')

  // Escape closes the dialog without sending anything.
  await focusPrompt(Command)
  await setPrompt(Command, '/feedback')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await setFeedbackDialogText(Command, 'Draft that is discarded')
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(userMessage).toHaveCount(0)

  // Cancel closes the dialog too, and reopening it starts with an empty field.
  await focusPrompt(Command)
  await setPrompt(Command, '/bug')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(field).toHaveValue('')
  await clickButton(Command, 'cancelFeedbackDialog')
  await expect(dialog).toHaveCount(0)

  // The close button closes it as well. Opening it from the prompt clears the prompt.
  await focusPrompt(Command)
  await setPrompt(Command, '/feedback')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await clickButton(Command, 'closeFeedbackDialog')
  await expect(dialog).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(userMessage).toHaveCount(0)
}
