import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { notLoggedInEvents, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.not-logged-in'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { account: { loggedIn: false } })

  const notice = Locator('.ClaudeNotice-notLoggedIn')
  const noticeTitle = notice.locator('.ClaudeNoticeTitle')
  const account = Locator('.ClaudeAccount')
  await expect(noticeTitle).toHaveText('Not logged in')
  await expect(notice).toContainText('claude auth login')
  await expect(account).toHaveCount(0)

  // A login that ended after the account was read, such as an expired one:
  // the CLI reports it for the prompt.
  await useMockDataAndShowClaude(Command, { events: notLoggedInEvents, exitCode: 1 })
  await submitPrompt(Command, 'Hello')

  const entry = Locator('.ClaudeEntryError-notLoggedIn')
  const error = entry.locator('.ClaudeErrorMessage')
  const hint = entry.locator('.ClaudeErrorHint')
  const output = entry.locator('.ClaudeAssistantText')
  // The message of the CLI is the headline; the friendly text says how to log in.
  await expect(error).toHaveText('Not logged in · Please run /login')
  await expect(hint).toContainText('Claude Code is not logged in')
  await expect(output).toHaveCount(0)
}
