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

export const name = 'claude.virtual-dom-view.tool-row-expand'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the notes.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'cat notes.txt', description: 'Read the notes' }),
      toolResultEvent('tool-1', 'one\ntwo\nthree'),
      ...textEvents('The notes have three lines.', 'mock-message-2'),
      successResult('The notes have three lines.'),
    ],
  })

  await submitPrompt(Command, 'Show the notes')

  const tool = Locator('.ClaudeToolCall')
  const row = tool.locator('.ClaudeToolRow')
  const toolResult = tool.locator('.ClaudeToolResult')
  const bashCommand = tool.locator('.ClaudeBashInput .ClaudeBashCommand')
  const outputRow = tool.locator('.ClaudeBashOutput')

  // Expanding the row adds the OUT row with the output below the IN row.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  await expect(bashCommand).toHaveText('cat notes.txt')
  await expect(outputRow).toHaveCount(1)
  await expect(toolResult).toHaveText('one\ntwo\nthree')

  // Collapsing it removes the OUT row and keeps the IN row.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(bashCommand).toHaveText('cat notes.txt')
  await expect(outputRow).toHaveCount(0)
  await expect(toolResult).toHaveCount(0)
}
