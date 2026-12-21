import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.logout-command'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'max' },
  })

  const account = Locator('.ClaudeAccount')
  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const title = notice.locator('.ClaudeNoticeTitle')
  const signIn = notice.locator('[name="signIn"]')
  await expect(account).toHaveText('Claude Max')
  await expect(notice).toHaveCount(0)

  await Command.executeExtensionCommand('claude.logout')

  await expect(title).toHaveText('Not logged in')
  await expect(signIn).toHaveText('Sign in')
  await expect(account).toHaveCount(0)

  // Signing in again works after logging out.
  await clickButton(Command, 'signIn')

  await expect(account).toHaveText('Claude Max')
  await expect(notice).toHaveCount(0)
}
