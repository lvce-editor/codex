import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  rateLimitEvent,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-warning'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      rateLimitEvent({
        rateLimitType: 'five_hour',
        status: 'allowed_warning',
        utilization: 0.85,
      }),
      ...textEvents('Still working'),
      successResult('Still working'),
    ],
  })

  await submitPrompt(Command, 'Hello')

  const notice = Locator('.ClaudeNotice-usageWarning')
  const noticeTitle = notice.locator('.ClaudeNoticeTitle')
  const noticeMessage = notice.locator('.ClaudeNoticeMessage')
  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  await expect(output).toHaveText('Still working')
  await expect(status).toHaveText('Done')
  await expect(noticeTitle).toHaveText('Approaching usage limit')
  await expect(noticeMessage).toHaveText(
    "You've used 85% of your 5-hour limit.",
  )
}
