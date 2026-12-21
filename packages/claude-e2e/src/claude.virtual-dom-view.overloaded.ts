import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { apiErrorEvents, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.overloaded'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: apiErrorEvents('overloaded', 'API Error: 529 Overloaded. The API is temporarily overloaded; please try again.'),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  const entry = Locator('.ClaudeEntryError-overloaded')
  const error = entry.locator('.ClaudeErrorMessage')
  const hint = entry.locator('.ClaudeErrorHint')
  const detail = entry.locator('.ClaudeErrorDetail')
  // Like the Claude Code VS Code extension, the message of the CLI is the
  // headline, without a rewritten text.
  await expect(error).toHaveText('API Error: 529 Overloaded. The API is temporarily overloaded; please try again.')
  await expect(hint).toHaveCount(0)
  await expect(detail).toHaveCount(0)
}
