import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.dialog-new-session-closes'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', orgName: 'Example Organization', subscriptionType: 'max' },
  })

  const input = Locator('.ClaudeInput')
  const dialog = Locator('.ClaudeDialog')
  const output = Locator('.ClaudeAssistantText')
  const emptyTitle = Locator('.ClaudeEmptyTitle')

  await submitPrompt(Command, 'Hello')
  await expect(output).toHaveText('Mock Claude received: Hello')

  await focusPrompt(Command)
  await setPrompt(Command, '/usage')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(dialog).toBeFocused()

  // A new session closes the dialog and focuses the prompt of the new chat.
  await Command.executeExtensionCommand('claude.newChat')
  await expect(output).toHaveCount(0)
  await expect(emptyTitle).toBeVisible()
  await expect(dialog).toHaveCount(0)
  await expect(input).toBeFocused()
}
