import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.sign-in-button'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { account: { loggedIn: false } })

  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const title = notice.locator('.ClaudeNoticeTitle')
  const actions = notice.locator('.ClaudeNoticeAction')
  const signIn = notice.locator('[name="signIn"]')
  const signInConsole = notice.locator('[name="signInConsole"]')
  const retry = notice.locator('[name="refreshAccount"]')
  const providerDocs = notice.locator('.ClaudeNoticeLink')
  await expect(title).toHaveText('Not logged in')
  await expect(notice).toContainText('claude auth login')
  await expect(actions).toHaveCount(3)
  await expect(signIn).toHaveText('Sign in')
  await expect(signInConsole).toHaveText('Anthropic Console')
  await expect(retry).toHaveText('Retry')
  await expect(providerDocs).toHaveText('Bedrock, Foundry or Vertex setup guide')
}
