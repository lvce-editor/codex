import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  streamingToolUseEvents,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.edit-diff-streaming-input'

// The file path arrives first; the rest of the input follows after a pause
// that is shorter than the 2 second timeout of expect.
const inputParts = ['{"file_path":"/src/a.ts","old_string":"const a', ' = 1","new_string":"const a = 2"}']

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...streamingToolUseEvents('tool-1', 'Edit', inputParts, 1200),
      toolResultEvent('tool-1', 'The file /src/a.ts has been updated successfully.'),
      ...textEvents('The file is updated.', 'mock-message-2'),
      successResult('The file is updated.'),
    ],
  })

  await submitPrompt(Command, 'Edit a.ts')

  const tool = Locator('.ClaudeToolCall')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  const diffCall = Locator('.ClaudeDiffCall')
  const count = Locator('.ClaudeDiffCount')
  const hunks = Locator('.ClaudeDiffHunk')
  const removedLines = Locator('.ClaudeEditRemoved')
  const addedLines = Locator('.ClaudeEditAdded')

  // While the input streams, the card shows the file but no diff yet.
  await expect(tool).toHaveCount(1)
  await expect(toolSummary).toHaveText('/src/a.ts')
  await expect(diffCall).toHaveCount(0)
  await expect(hunks).toHaveCount(0)

  // The diff appears when the input is complete.
  await expect(diffCall).toHaveCount(1)
  await expect(count).toHaveText('+1 −1')
  await expect(removedLines).toHaveText('const a = 1')
  await expect(addedLines).toHaveText('const a = 2')
}
