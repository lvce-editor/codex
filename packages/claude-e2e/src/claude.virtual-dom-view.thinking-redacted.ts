import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  messageStartEvent,
  redactedThinkingEvents,
  submitPrompt,
  successResult,
  textBlockEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-redacted'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [messageStartEvent(), ...redactedThinkingEvents(), ...textBlockEvents('Use option B.', 1), successResult('Use option B.')],
  })

  await submitPrompt(Command, 'Which option?')

  // A redacted thinking is a row without text, so it has no toggle.
  const redacted = Locator('.ClaudeThinkingRedacted')
  const redactedLabel = Locator('.ClaudeThinkingRedacted .ClaudeThinkingLabel')
  const redactedToggle = Locator('.ClaudeThinkingRedacted [aria-expanded]')
  const thinkingText = Locator('.ClaudeThinkingText')
  await expect(redacted).toHaveCount(1)
  await expect(redactedLabel).toContainText('Thought for')
  await expect(redactedToggle).toHaveCount(0)
  await expect(thinkingText).toHaveCount(0)

  // The answer still renders below it, and the turn completes.
  const answer = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  await expect(answer).toContainText('Use option B.')
  await expect(status).toHaveText('')
}
