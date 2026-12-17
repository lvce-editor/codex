import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.date-separator'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const separators = Locator('.ClaudeDateSeparator')
  const statuses = Locator('.ClaudeRunStatus')
  const firstStatus = statuses.nth(0)
  await expect(separators).toHaveCount(0)

  await submitPrompt(Command, 'First question')
  await expect(statuses).toHaveCount(1)
  await expect(firstStatus).toHaveText('Done')

  // eslint-disable-next-line e2e/no-nondeterministic-values -- the view labels the separator with the real current date
  const now = Date.now()
  // Like the Claude Code VS Code extension, for example "Thu, Dec 10".
  const today = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  }).format(now)
  const separator = separators.nth(0)
  const label = Locator('.ClaudeDateSeparatorLabel')
  const lines = Locator('.ClaudeDateSeparatorLine')
  await expect(separators).toHaveCount(1)
  await expect(separator).toHaveAttribute('role', 'separator')
  await expect(label).toHaveText(today)
  await expect(lines).toHaveCount(2)

  // A follow-up prompt on the same day shows no second date.
  await submitPrompt(Command, 'Follow-up question')
  await expect(statuses).toHaveCount(2)
  await expect(separators).toHaveCount(1)
}
