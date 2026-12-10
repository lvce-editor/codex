import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  rateLimitEvent,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-warning-dismiss'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      rateLimitEvent({
        rateLimitType: 'seven_day',
        resetsAt: 1_800_000_000,
        status: 'allowed_warning',
        utilization: 0.77,
      }),
      ...textEvents('Still working'),
      successResult('Still working'),
    ],
  })

  await submitPrompt(Command, 'Hello')

  const warning = Locator('.ClaudeUsageWarning')
  const warningText = warning.locator('.ClaudeUsageWarningText')
  const status = Locator('.ClaudeRunStatus')
  await expect(status).toHaveText('Done')
  await expect(warningText).toContainText(
    "You've used 77% of your weekly limit · resets ",
  )
  await clickButton(Command, 'dismissUsageWarning')
  await expect(warning).toHaveCount(0)
}
