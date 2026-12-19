import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, usageLimitEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-limit-no-reset-time'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'max' },
    events: usageLimitEvents('five_hour'),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const banner = Locator('.ClaudeUsageLimit')
  const text = banner.locator('.ClaudeUsageWarningText')
  const actions = banner.locator('.ClaudeUsageWarningAction')
  const error = Locator('.ClaudeEntryError-usageLimit .ClaudeErrorMessage')
  // Without a reset time the message names no time, and never "Invalid Date".
  await expect(text).toHaveText("You've hit your 5-hour limit")
  await expect(actions).toHaveText('View usage')
  await expect(error).toHaveText("You've hit your 5-hour limit.")
}
