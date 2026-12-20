import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { apiErrorEvents, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.api-error-single-row'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: apiErrorEvents('overloaded', 'API Error: 529 Overloaded. The API is temporarily overloaded; please try again.'),
    exitCode: 1,
  })

  await submitPrompt(Command, 'Hello')

  // Like the Claude Code VS Code extension, an API error is one row: the
  // message of the CLI, then Copy and Try again.
  const entry = Locator('.ClaudeEntryError-overloaded')
  const rows = entry.locator('.ClaudeErrorRow')
  const messages = entry.locator('.ClaudeErrorMessage')
  const message = rows.locator('.ClaudeErrorMessage')
  const copy = rows.locator('.ClaudeErrorActions .ClaudeErrorCopyButton')
  const retry = rows.locator('.ClaudeErrorActions .ClaudeRetryButton')
  const status = entry.locator('.ClaudeRunStatus')
  const hint = entry.locator('.ClaudeErrorHint')
  const detail = entry.locator('.ClaudeErrorDetail')
  await expect(rows).toHaveCount(1)
  await expect(messages).toHaveCount(1)
  await expect(message).toHaveText('API Error: 529 Overloaded. The API is temporarily overloaded; please try again.')
  await expect(copy).toHaveCount(1)
  await expect(retry).toHaveText('Try again')
  // No separate Failed label, and no rewritten headline or monospace detail.
  await expect(status).toHaveCount(0)
  await expect(hint).toHaveCount(0)
  await expect(detail).toHaveCount(0)
}
