import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.empty-prompt-validation'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  await submitPrompt(Command, ' '.repeat(3))

  const error = Locator('.ClaudeComposer .ClaudeErrorMessage')
  const entries = Locator('.ClaudeEntry')
  await expect(error).toHaveText('Enter a prompt for Claude.')
  await expect(entries).toHaveCount(0)
}
