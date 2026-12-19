import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, usageLimitEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-limit-view-usage'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { email: 'someone@example.com', subscriptionType: 'pro' },
    events: usageLimitEvents('five_hour', 1_800_000_000),
    exitCode: 1,
    usageText: [
      'You are currently using your subscription to power your Claude Code usage',
      '',
      'Current session: 100% used · 3h of 5h · resets 1:50pm (UTC)',
      'Current week (all models): 40% used · day 4 of 7 · resets Dec 21, 10pm (UTC)',
    ].join('\n'),
  })

  await submitPrompt(Command, 'Hello')

  const banner = Locator('.ClaudeUsageLimit')
  const panel = Locator('.ClaudeUsagePanel')
  const title = Locator('.ClaudeUsagePanelTitle')
  const sessionLabel = Locator('.ClaudeUsageLimitLabel').nth(0)
  const sessionPercent = Locator('.ClaudeUsageLimitPercent').nth(0)
  await expect(banner).toBeVisible()
  await expect(panel).toHaveCount(0)

  // View usage opens the Account & Usage panel of the /usage command.
  await clickButton(Command, 'showUsage')
  await expect(panel).toBeVisible()
  await expect(title).toHaveText('Account & Usage')
  await expect(sessionLabel).toHaveText('Session (5hr)')
  await expect(sessionPercent).toHaveText('100%')

  await clickButton(Command, 'closeUsagePanel')
  await expect(panel).toHaveCount(0)
  await expect(banner).toBeVisible()
}
