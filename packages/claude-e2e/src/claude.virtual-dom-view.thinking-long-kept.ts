import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  contentBlockStopEvent,
  messageStartEvent,
  submitPrompt,
  successResult,
  textBlockEvents,
  thinkingStartEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-long-kept'

export const test: Test = async ({ Command, expect, Locator }) => {
  // A thinking block without text that takes a while is still shown, unlike a
  // short empty one, which is hidden. The pause is just over the 1.5 s threshold,
  // and the lines have no delay, so the block stops well within the wait of an
  // expectation.
  await useMockDataAndShowClaude(Command, {
    delayMs: 0,
    events: [
      messageStartEvent(),
      ...thinkingStartEvents(''),
      { delay_ms: 1600, type: 'mock_pause' },
      contentBlockStopEvent(0),
      ...textBlockEvents('The answer.', 1),
      successResult('The answer.'),
    ],
  })

  await submitPrompt(Command, 'Which option?')

  const thinking = Locator('.ClaudeThinking')
  const label = Locator('.ClaudeThinkingLabel')
  await expect(thinking).toHaveCount(1)
  await expect(label).toHaveText('Thought for 2s')
}
