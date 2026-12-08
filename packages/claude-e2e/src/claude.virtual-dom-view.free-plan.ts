import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.free-plan'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'free' },
  })

  const account = Locator('.ClaudeAccount')
  const notice = Locator('.ClaudeNotice-freePlan')
  const noticeTitle = notice.locator('.ClaudeNoticeTitle')
  await expect(account).toHaveText('Claude Free')
  await expect(noticeTitle).toHaveText('Claude Free plan')
  await expect(notice).toContainText('does not include Claude Code')
}
