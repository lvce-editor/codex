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

export const name = 'claude.virtual-dom-view.notebook-edit-failed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('notebook-1', 'NotebookEdit', { cell_id: 'cell-9', new_source: 'print(1)', notebook_path: '/workspace/demo.ipynb' }),
      toolResultEvent('notebook-1', 'Cell with ID "cell-9" not found in notebook.', true),
      ...textEvents('The cell does not exist.', 'mock-message-2'),
      successResult('The cell does not exist.'),
    ],
  })

  await submitPrompt(Command, 'Edit cell 9')

  const tool = Locator('.ClaudeToolCall')
  const result = tool.locator('.ClaudeToolResult')
  const preview = tool.locator('.ClaudeWritePreview')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  // A failed NotebookEdit shows its error instead of the source it did not
  // write.
  await expect(result).toHaveText('Cell with ID "cell-9" not found in notebook.')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(preview).toHaveCount(0)
  await expect(lineCount).toHaveCount(0)
}
