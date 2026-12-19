import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.turn-status-failed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: [],
    isError: true,
    resultText: 'Request failed: rate limited.',
  })
  await submitPrompt(Command, 'Hello')

  const status = Locator('.ClaudeRunStatus')
  const error = Locator('.ClaudeEntry .ClaudeErrorMessage')
  const spinner = Locator('.ClaudeRunSpinner')
  await expect(status).toHaveText('Failed')
  await expect(error).toHaveText('Request failed: rate limited.')
  await expect(spinner).toHaveCount(0)
}
