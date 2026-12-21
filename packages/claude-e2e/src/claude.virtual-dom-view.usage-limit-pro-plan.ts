import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, usageLimitEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-limit-pro-plan'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'pro' },
    events: usageLimitEvents('five_hour', 1_800_000_000),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const entry = Locator('.ClaudeEntryError-usageLimit')
  const error = entry.locator('.ClaudeErrorMessage')
  const detail = entry.locator('.ClaudeErrorDetail')
  const status = Locator('.ClaudeRunStatus')
  // The error row says that the turn failed, without a separate Failed label.
  await expect(status).toHaveCount(0)
  await expect(error).toContainText("You've hit your 5-hour limit. It resets")
  await expect(error).toContainText('Upgrade to Max for higher limits.')
  await expect(detail).toHaveText("You've hit your usage limit")
}
