import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  usageLimitEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.usage-limit-max-plan'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    account: { subscriptionType: 'max' },
    events: usageLimitEvents('seven_day'),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const error = Locator('.ClaudeEntryError-usageLimit .ClaudeErrorMessage')
  await expect(error).toHaveText("You've hit your weekly limit.")
}
