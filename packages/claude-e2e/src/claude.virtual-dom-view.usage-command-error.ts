import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-command-error'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    usageError: 'Usage is only available for subscription plans.',
  })

  const panel = Locator('.ClaudeUsagePanel')
  const error = Locator('.ClaudeUsageError')
  const limits = Locator('.ClaudeUsageLimit')
  const manageLink = Locator('.ClaudeUsageLink')

  // The panel still shows the account and explains why there is no usage.
  await clickButton(Command, 'slash:accountUsage')
  await expect(panel).toBeVisible()
  await expect(error).toHaveText('Usage is only available for subscription plans.')
  await expect(limits).toHaveCount(0)
  await expect(manageLink).toBeVisible()
}
