import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.dialog-close-button'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
  })

  const input = Locator('.ClaudeInput')
  const dialog = Locator('.ClaudeDialog')
  const close = Locator('.ClaudeDialogClose')

  await focusPrompt(Command)
  await setPrompt(Command, '/usage')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(dialog).toBeFocused()
  await expect(close).toHaveAttribute('aria-label', 'Close')

  // The close button in the header closes the dialog, and the prompt gets the focus back.
  await clickButton(Command, 'closeUsagePanel')
  await expect(dialog).toHaveCount(0)
  await expect(close).toHaveCount(0)
  await expect(input).toBeFocused()
}
