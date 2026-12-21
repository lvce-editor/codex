import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-row-collapsed'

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

  // One row shows the description and the number of output lines. The IN row
  // below it shows the command; the output stays hidden until the row is
  // expanded.
  const tool = Locator('.ClaudeToolCall')
  const row = tool.locator('.ClaudeToolRow')
  const rowName = row.locator('.ClaudeToolName')
  const rowSummary = row.locator('.ClaudeToolSummary')
  const lineCount = row.locator('.ClaudeToolLineCount')
  const toolResult = tool.locator('.ClaudeToolResult')
  const bashCommand = tool.locator('.ClaudeBashInput .ClaudeBashCommand')
  const outputRow = tool.locator('.ClaudeBashOutput')
  await expect(tool).toHaveCount(1)
  await expect(row).toHaveCount(1)
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(rowName).toHaveText('Bash')
  await expect(rowSummary).toHaveText('Read the notes')
  await expect(lineCount).toHaveText('3 lines')
  await expect(bashCommand).toHaveText('cat notes.txt')
  await expect(outputRow).toHaveCount(0)
  await expect(toolResult).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
