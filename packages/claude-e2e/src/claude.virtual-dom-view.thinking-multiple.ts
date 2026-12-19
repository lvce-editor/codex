import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  messageStartEvent,
  submitPrompt,
  successResult,
  textBlockEvents,
  thinkingEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.thinking-multiple'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      messageStartEvent('mock-message-1'),
      ...thinkingEvents('First thought.', 0),
      ...toolUseEvents('tool-1', 'Read', { file_path: '/src/a.ts' }),
      toolResultEvent('tool-1', '1\tconst a = 1'),
      messageStartEvent('mock-message-2'),
      ...thinkingEvents('Second thought.', 0),
      ...textBlockEvents('The file sets a.', 1),
      successResult('The file sets a.'),
    ],
  })

  await submitPrompt(Command, 'Read a.ts and explain it')

  // Two thinking rows, one before and one after the tool call.
  const thinking = Locator('.ClaudeThinking')
  const thinkingBeforeTool = Locator('.ClaudeThinking + .ClaudeToolCall')
  const toolBeforeThinking = Locator('.ClaudeToolCall + .ClaudeThinking')
  const answerAfterThinking = Locator('.ClaudeToolCall + .ClaudeThinking + .ClaudeAssistantText')
  await expect(thinking).toHaveCount(2)
  await expect(thinkingBeforeTool).toHaveCount(1)
  await expect(toolBeforeThinking).toHaveCount(1)
  await expect(answerAfterThinking).toHaveCount(1)

  // Each row keeps its own thinking text, in stream order.
  await clickButton(Command, 'toggleTool:thinking:run-1:2')
  const thinkingText = Locator('.ClaudeThinkingText')
  await expect(thinkingText).toHaveText('Second thought.')
}
