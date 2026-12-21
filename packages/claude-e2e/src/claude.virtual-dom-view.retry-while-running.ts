// cspell:ignore Entryrunning Entrystopped
import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { apiErrorEvents, clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.retry-while-running'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    promptEvents: [apiErrorEvents('overloaded', 'Overloaded')],
    turns: [{ hang: true, prompt: 'Slow' }],
  })
  const entries = Locator('.ClaudeEntry')
  const retry = Locator('.ClaudeRetryButton')
  const runningStatus = Locator('.ClaudeEntryrunning .ClaudeRunStatus')
  const stoppedStatus = Locator('.ClaudeEntrystopped .ClaudeRunStatus')

  await submitPrompt(Command, 'Hello')
  await expect(retry).toHaveCount(1)

  // Another turn runs, so Try again is disabled.
  await submitPrompt(Command, 'Slow down')
  await expect(runningStatus).toHaveClass('ClaudeRunStatusRunning')
  await expect(retry).toHaveJSProperty('disabled', true)

  // A click on the disabled button does not start a second turn.
  await clickButton(Command, 'retryEntry:run-1')
  await expect(entries).toHaveCount(2)

  await clickButton(Command, 'stop')
  await expect(stoppedStatus).toHaveText('Stopped')
  await expect(retry).toHaveJSProperty('disabled', false)
}
