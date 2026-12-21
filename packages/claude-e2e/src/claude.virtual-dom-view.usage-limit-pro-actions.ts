import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, usageLimitEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-limit-pro-actions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'pro' },
    events: usageLimitEvents('five_hour', 1_800_000_000),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const status = Locator('.ClaudeRunStatus')
  const banner = Locator('.ClaudeUsageLimit')
  const text = banner.locator('.ClaudeUsageWarningText')
  const actions = banner.locator('.ClaudeUsageWarningAction')
  const upgrade = actions.nth(0)
  const viewUsage = actions.nth(1)
  // The error row says that the turn failed, without a separate Failed label.
  await expect(status).toHaveCount(0)
  await expect(banner).toBeVisible()
  await expect(text).toContainText("You've hit your 5-hour limit · resets ")
  await expect(actions).toHaveCount(2)
  await expect(upgrade).toHaveText('Upgrade to Max')
  await expect(viewUsage).toHaveText('View usage')
}
