import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, usageLimitEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-limit-max-actions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'max' },
    events: usageLimitEvents('seven_day', 1_800_000_000),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const banner = Locator('.ClaudeUsageLimit')
  const text = banner.locator('.ClaudeUsageWarningText')
  const actions = banner.locator('.ClaudeUsageWarningAction')
  const error = Locator('.ClaudeEntryError-usageLimit .ClaudeErrorMessage')
  await expect(banner).toBeVisible()
  await expect(text).toContainText("You've hit your weekly limit · resets ")
  await expect(actions).toHaveCount(1)
  await expect(actions).toHaveText('View usage')
  await expect(error).toContainText("You've hit your weekly limit.")

  // Closing the banner keeps the message of the failed prompt.
  await clickButton(Command, 'dismissUsageWarning')
  await expect(banner).toHaveCount(0)
  await expect(error).toContainText("You've hit your weekly limit.")
}
