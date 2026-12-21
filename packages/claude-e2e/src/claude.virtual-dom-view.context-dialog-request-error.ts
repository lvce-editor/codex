import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, successResult, textEvents, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.context-dialog-request-error'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    contextUsageError: 'get_context_usage is not supported in this context',
    events: [...textEvents('Hello! How can I help?'), successResult('Hello! How can I help?')],
  })

  const dialog = Locator('.ClaudeContextDialog')
  const error = Locator('.ClaudeContextError')
  const errorText = Locator('.ClaudeContextErrorText')
  const retry = Locator('.ClaudeContextRetry')
  const compact = Locator('.ClaudeContextCompact')
  const assistantMessages = Locator('.ClaudeAssistantText')

  await submitPrompt(Command, 'Say hello.')
  await expect(assistantMessages).toHaveCount(1)

  // A CLI that cannot report its context usage shows why, with Try again.
  await submitPrompt(Command, '/context')
  await expect(dialog).toBeVisible()
  await expect(error).toBeVisible()
  await expect(errorText).toHaveText('Couldn’t load context usage: get_context_usage is not supported in this context')
  await expect(retry).toHaveText('Try again')
  await expect(compact).toHaveCount(0)

  // Try again reads it again; the dialog stays open with the error.
  await clickButton(Command, 'retryContextUsage')
  await expect(dialog).toBeVisible()
  await expect(errorText).toHaveText('Couldn’t load context usage: get_context_usage is not supported in this context')
}
