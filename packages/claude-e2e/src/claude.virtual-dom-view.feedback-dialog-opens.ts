import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.feedback-dialog-opens'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const dialog = Locator('.ClaudeFeedbackDialog')
  const title = Locator('.ClaudeFeedbackTitle')
  const field = Locator('.ClaudeFeedbackInput')
  const userMessage = Locator('.ClaudeUserMessage')

  // Typing /feedback offers the Feedback action of the Support section.
  await focusPrompt(Command)
  await setPrompt(Command, '/feedback')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('Feedback')

  // Enter opens the Feedback dialog instead of sending the command to Claude.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(dialog).toBeVisible()
  await expect(title).toHaveText('Feedback')
  await expect(field).toHaveAttribute('placeholder', 'Describe a problem or an idea (optional)')
  await expect(userMessage).toHaveCount(0)

  // Escape closes it, and /bug opens the same dialog as an alias.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await focusPrompt(Command)
  await setPrompt(Command, '/bug')
  await expect(selected).toHaveText('/bug')
  await KeyBoard.press('Enter')
  await expect(dialog).toBeVisible()
  await expect(title).toHaveText('Feedback')
  await expect(userMessage).toHaveCount(0)
}
