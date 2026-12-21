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

export const name = 'claude.virtual-dom-view.tool-output-long-line-wraps'

// A line of 500 characters without spaces is the worst case for wrapping.
const longLine = '0123456789'.repeat(50)

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Printing the value.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'echo value' }),
      toolResultEvent('tool-1', longLine),
      ...textEvents('Printed.', 'mock-message-2'),
      successResult('Printed.'),
    ],
  })

  await submitPrompt(Command, 'Print the value')

  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(longLine)
  // The line wraps inside the card, so the result has no horizontal scrollbar.
  await expect(toolResult).toHaveCSS('whiteSpace', 'pre-wrap')
  await expect(toolResult).toHaveCSS('overflowWrap', 'anywhere')
  await expect(toolResult).toHaveCSS('overflowX', 'hidden')
  const toggle = Locator('.ClaudeToolResultToggle')
  await expect(toggle).toHaveCount(0)
}
