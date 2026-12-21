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

export const name = 'claude.virtual-dom-view.tool-row-copy-command'

export const test: Test = async ({ ClipBoard, Command, expect, Locator }) => {
  await ClipBoard.enableMemoryClipBoard()
  await ClipBoard.writeText('before')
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

  // The Copy command button of a collapsed Bash row is next to the row, not
  // inside its toggle button, so copying does not expand the row.
  const header = Locator('.ClaudeToolCall .ClaudeToolHeader')
  const row = header.locator('.ClaudeToolRow')
  const copy = header.locator('.ClaudeBashCopyButton')
  const nestedCopy = row.locator('.ClaudeBashCopyButton')
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(copy).toHaveCount(1)
  await expect(nestedCopy).toHaveCount(0)

  await clickButton(Command, 'copyCommand:tool-1')

  await ClipBoard.shouldHaveText('cat notes.txt')
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(toolResult).toHaveCount(0)
}
