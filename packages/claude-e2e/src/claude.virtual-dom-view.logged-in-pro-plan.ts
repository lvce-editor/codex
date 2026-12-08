import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.logged-in-pro-plan'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'pro' },
  })

  const account = Locator('.ClaudeAccount')
  const notices = Locator('.ClaudeNotice')
  await expect(account).toHaveText('Claude Pro')
  await expect(notices).toHaveCount(0)

  await submitPrompt(Command, 'Hello')

  const output = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  await expect(output).toHaveText('Mock Claude received: Hello')
  await expect(status).toHaveText('Done')
}
