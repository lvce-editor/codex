import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.logged-in-max-plan'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'max' },
  })

  const account = Locator('.ClaudeAccount')
  const notices = Locator('.ClaudeNotice')
  await expect(account).toHaveText('Claude Max')
  await expect(notices).toHaveCount(0)
}
