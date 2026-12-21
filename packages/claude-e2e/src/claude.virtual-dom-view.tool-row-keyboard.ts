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

export const name = 'claude.virtual-dom-view.tool-row-keyboard'

// The row is a native button, so Enter and Space expand it through the same
// click handler. The harness cannot move the focus to a row, so this test
// checks the button and its handler rather than the key press.
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Listing the files.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'ls' }),
      toolResultEvent('tool-1', 'a.ts\nb.ts\nc.ts'),
      ...textEvents('There are three files.', 'mock-message-2'),
      successResult('There are three files.'),
    ],
  })

  await submitPrompt(Command, 'List the files')

  const row = Locator('button.ClaudeToolRow')
  const toolResult = Locator('.ClaudeToolResult')
  await expect(row).toHaveCount(1)
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(row).toHaveAttribute('name', 'toggleTool:tool-1')

  await clickButton(Command, 'toggleTool:tool-1')
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  await expect(toolResult).toHaveText('a.ts\nb.ts\nc.ts')
}
