import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  messageStartEvent,
  submitPrompt,
  successResult,
  textBlockEvents,
  thinkingEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-collapsed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [messageStartEvent(), ...thinkingEvents('Weighing the options.'), ...textBlockEvents('Use option B.', 1), successResult('Use option B.')],
  })

  await submitPrompt(Command, 'Which option?')

  const thinking = Locator('.ClaudeThinking')
  const header = Locator('.ClaudeThinkingHeader')
  const thinkingText = Locator('.ClaudeThinkingText')
  const answerAfterThinking = Locator('.ClaudeThinking + .ClaudeAssistantText')
  const answer = Locator('.ClaudeAssistantText')

  // The thinking is a collapsed row that shows how long it took.
  await expect(thinking).toHaveCount(1)
  await expect(header).toContainText('Thought for')
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(thinkingText).toHaveCount(0)

  // The row sits directly above the answer.
  await expect(answerAfterThinking).toHaveCount(1)
  await expect(answer).toContainText('Use option B.')
}
