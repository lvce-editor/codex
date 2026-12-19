import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.sign-in-prompt-while-signed-out'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { account: { loggedIn: false } })

  const input = Locator('.ClaudeInput')
  const error = Locator('.ClaudeComposer .ClaudeErrorMessage')
  const userMessage = Locator('.ClaudeUserMessage')
  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const reply = Locator('.ClaudeAssistantText')
  await expect(notice).toBeVisible()

  await submitPrompt(Command, 'Explain this project')

  // The prompt is not sent, and stays in the composer.
  await expect(error).toHaveText('Sign in to Claude Code before sending a prompt. Click Sign in above, or run "claude auth login" in a terminal.')
  await expect(input).toHaveValue('Explain this project')
  await expect(userMessage).toHaveCount(0)

  // After signing in, the message goes away and the same prompt can be sent.
  await clickButton(Command, 'signIn')
  await expect(error).toHaveCount(0)
  await expect(input).toHaveValue('Explain this project')
  await Command.executeExtensionCommand('claude.submit')
  await expect(userMessage).toHaveCount(1)
  await expect(reply).toContainText('Mock Claude received: Explain this project')
}
