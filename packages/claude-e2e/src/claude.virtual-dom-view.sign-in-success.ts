import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.sign-in-success'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { loggedIn: false, subscriptionType: 'max' },
    login: { delayMs: 50 },
  })

  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const account = Locator('.ClaudeAccount')
  const input = Locator('.ClaudeInput')
  await expect(notice).toBeVisible()
  await expect(account).toHaveCount(0)

  await clickButton(Command, 'signIn')

  await expect(notice).toHaveCount(0)
  await expect(account).toHaveText('Claude Max')
  await expect(input).toHaveJSProperty('disabled', false)

  await submitPrompt(Command, 'Hello')

  const reply = Locator('.ClaudeAssistantText')
  await expect(reply).toContainText('Mock Claude received: Hello')
}
