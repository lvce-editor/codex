import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.not-installed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { notInstalled: true })

  const notice = Locator('.ClaudeNotice-notInstalled')
  const noticeTitle = notice.locator('.ClaudeNoticeTitle')
  const retry = notice.locator('.ClaudeNoticeAction')
  await expect(noticeTitle).toHaveText('Claude Code CLI not found')
  await expect(notice).toContainText('claude.path')
  await expect(retry).toHaveText('Retry')

  await submitPrompt(Command, 'Hello')

  const error = Locator('.ClaudeEntryError-notInstalled .ClaudeErrorMessage')
  const status = Locator('.ClaudeRunStatus')
  // The error row says that the turn failed, without a separate Failed label.
  await expect(status).toHaveCount(0)
  await expect(error).toContainText('Could not find the Claude CLI')

  await Command.executeExtensionCommand('claude.refreshAccount')
  await expect(noticeTitle).toHaveText('Claude Code CLI not found')
}
