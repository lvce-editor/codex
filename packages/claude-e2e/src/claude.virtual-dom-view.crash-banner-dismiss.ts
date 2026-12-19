import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.crash-banner-dismiss'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: ['Partial answer'],
    exitCode: 1,
    stderr: 'Invalid API key',
  })

  await submitPrompt(Command, 'Hello')

  const banner = Locator('.ClaudeErrorBanner')
  await expect(banner).toHaveCount(1)

  await clickButton(Command, 'dismissError:run-1')

  const answer = Locator('.ClaudeEntryError-exitCode .ClaudeAssistantText')
  await expect(banner).toHaveCount(0)
  await expect(answer).toHaveText('Partial answer')
}
