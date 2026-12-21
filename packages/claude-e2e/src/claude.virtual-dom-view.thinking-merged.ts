import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  messageStartEvent,
  submitPrompt,
  successResult,
  textBlockEvents,
  thinkingEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-merged'

// The row of the first turn, which is the merged thinking of content blocks 0 and 1.
const toggle = 'toggleTool:thinking:run-1:0'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Two short thinking blocks in a row, without a tool call or text between them.
  await useMockDataAndShowClaude(Command, {
    events: [
      messageStartEvent(),
      ...thinkingEvents('First thought.', 0),
      ...thinkingEvents('Second thought.', 1),
      ...textBlockEvents('The answer.', 2),
      successResult('The answer.'),
    ],
  })

  await submitPrompt(Command, 'Which option?')

  // The two blocks show as one row, which is still labelled with its duration.
  const thinking = Locator('.ClaudeThinking')
  const label = Locator('.ClaudeThinkingLabel')
  const answer = Locator('.ClaudeAssistantText')
  await expect(thinking).toHaveCount(1)
  await expect(label).toHaveText('Thought for 1s')
  await expect(answer).toHaveCount(1)

  // Expanded, the row shows the text of both blocks.
  await clickButton(Command, toggle)
  const thinkingText = Locator('.ClaudeThinkingText')
  await expect(thinkingText).toHaveText('First thought.\n\nSecond thought.')
}
