import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, mockContextUsage, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-dialog-no-session'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { contextUsage: mockContextUsage })

  const dialog = Locator('.ClaudeContextDialog')
  const empty = Locator('.ClaudeContextEmpty')
  const emptyTitle = Locator('.ClaudeContextEmptyTitle')
  const emptyText = Locator('.ClaudeContextEmptyText')
  const total = Locator('.ClaudeContextTotal')
  const compact = Locator('.ClaudeContextCompact')
  const error = Locator('.ClaudeContextError')
  const errors = Locator('.ClaudeErrorMessage')
  const userMessages = Locator('.ClaudeUserMessage')

  // Before the first prompt the chat has no session, so the dialog shows an
  // empty state instead of an error.
  await focusPrompt(Command)
  await setPrompt(Command, '/context')
  await clickButton(Command, 'submit')
  await expect(dialog).toBeVisible()
  await expect(empty).toBeVisible()
  await expect(emptyTitle).toHaveText('No context usage yet')
  await expect(emptyText).toHaveText('Send a message to start a session. Its context usage is shown here.')
  await expect(total).toHaveCount(0)
  await expect(compact).toHaveCount(0)
  await expect(error).toHaveCount(0)
  await expect(errors).toHaveCount(0)
  await expect(userMessages).toHaveCount(0)

  await clickButton(Command, 'closeContextDialog')
  await expect(dialog).toHaveCount(0)
}
