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

export const name = 'claude.virtual-dom-view.edit-diff-single-line'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/a.ts',
        new_string: 'const a = 2',
        old_string: 'const a = 1',
      }),
      toolResultEvent('tool-1', 'The file /src/a.ts has been updated successfully.'),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  await submitPrompt(Command, 'Edit a.ts')

  const card = Locator('.ClaudeDiffCall')
  const toolName = card.locator('.ClaudeToolName')
  const cardSummary = card.locator('.ClaudeToolSummary')
  const cardCount = card.locator('.ClaudeDiffCount')
  const hunks = card.locator('.ClaudeDiffHunk')
  const removedLines = card.locator('.ClaudeEditRemoved')
  const addedLines = card.locator('.ClaudeEditAdded')
  const toolResult = card.locator('.ClaudeToolResult')
  const note = card.locator('.ClaudeDiffNote')
  await expect(card).toHaveCount(1)
  await expect(toolName).toHaveText('Edit')
  await expect(cardSummary).toHaveText('/src/a.ts')
  await expect(cardCount).toHaveText('+1 −1')
  await expect(hunks).toHaveCount(1)
  await expect(removedLines).toHaveCount(1)
  await expect(removedLines).toHaveText('const a = 1')
  await expect(addedLines).toHaveCount(1)
  await expect(addedLines).toHaveText('const a = 2')
  // The diff replaces the result text of the CLI.
  await expect(toolResult).toHaveCount(0)
  await expect(note).toHaveCount(0)
}
