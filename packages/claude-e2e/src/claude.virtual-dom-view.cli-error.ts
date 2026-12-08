import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.cli-error'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: [],
    exitCode: 1,
    stderr: 'Invalid API key',
  })

  await submitPrompt(Command, 'Hello')

  const status = Locator('.ClaudeRunStatus')
  const error = Locator('.ClaudeEntry .ClaudeErrorMessage')
  await expect(status).toHaveText('Failed')
  await expect(error).toHaveText('Invalid API key')
}
