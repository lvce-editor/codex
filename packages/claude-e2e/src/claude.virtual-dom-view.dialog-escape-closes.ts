import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.dialog-escape-closes'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
  })

  const input = Locator('.ClaudeInput')
  const overlay = Locator('.ClaudeDialogOverlay')
  const dialog = Locator('.ClaudeDialog')
  const title = Locator('.ClaudeDialogTitle')
  const userMessage = Locator('.ClaudeUserMessage')

  // Account & usage opens as a dialog over the dimmed transcript and takes the focus.
  await focusPrompt(Command)
  await setPrompt(Command, '/usage')
  await clickButton(Command, 'submit')
  await expect(overlay).toBeVisible()
  await expect(overlay).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.4)')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAttribute('role', 'dialog')
  await expect(title).toHaveText('Account & Usage')
  await expect(dialog).toBeFocused()

  // Escape closes it and the prompt gets the focus back.
  await KeyBoard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(overlay).toHaveCount(0)
  await expect(input).toBeFocused()
  await expect(userMessage).toHaveCount(0)
}
