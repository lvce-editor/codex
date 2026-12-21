import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-output-short'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Checking the output.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'cat notes.txt' }),
      toolResultEvent('tool-1', 'first\nsecond\nthird'),
      ...textEvents('Done.', 'mock-message-2'),
      successResult('Done.'),
    ],
  })

  await submitPrompt(Command, 'Show the notes')

  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  const toggle = Locator('.ClaudeToolCall .ClaudeToolResultToggle')
  // Three lines are shown in full, so there is no Show more button.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText('first\nsecond\nthird')
  await expect(toggle).toHaveCount(0)
}
