import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.logout-fails'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'max' },
    logout: { exitCode: 1, stderr: 'Failed to remove credentials' },
  })

  const account = Locator('.ClaudeAccount')
  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const error = Locator('.ClaudeErrorMessage')
  await expect(account).toHaveText('Claude Max')

  await Command.executeExtensionCommand('claude.logout')

  await expect(error).toHaveText('Could not log out of Claude Code: Failed to remove credentials')
  await expect(account).toHaveText('Claude Max')
  await expect(notice).toHaveCount(0)

  // The account that the CLI reports is still logged in.
  await Command.executeExtensionCommand('claude.refreshAccount')

  await expect(account).toHaveText('Claude Max')
  await expect(notice).toHaveCount(0)
}
