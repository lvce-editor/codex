// cspell:ignore Noticeerror

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.sign-in-failure'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { loggedIn: false },
    login: { exitCode: 1, stderr: 'OAuth error: Request failed with status code 400' },
  })

  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const title = notice.locator('.ClaudeNoticeTitle')
  const detail = notice.locator('.ClaudeNoticeDetail')
  const signIn = notice.locator('[name="signIn"]')
  const account = Locator('.ClaudeAccount')
  await expect(title).toHaveText('Not logged in')

  await clickButton(Command, 'signIn')

  await expect(title).toHaveText('Sign-in failed')
  await expect(notice).toHaveClass('ClaudeNoticeerror')
  await expect(notice).toContainText('Could not sign in to Claude Code')
  await expect(detail).toHaveText('OAuth error: Request failed with status code 400')
  await expect(signIn).toBeVisible()
  await expect(signIn).toHaveText('Sign in')
  await expect(account).toHaveCount(0)
}
