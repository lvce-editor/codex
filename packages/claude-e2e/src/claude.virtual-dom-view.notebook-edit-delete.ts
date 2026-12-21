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

export const name = 'claude.virtual-dom-view.notebook-edit-delete'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('notebook-1', 'NotebookEdit', {
        cell_id: 'cell-2',
        edit_mode: 'delete',
        new_source: '',
        notebook_path: '/workspace/demo.ipynb',
      }),
      toolResultEvent('notebook-1', 'Deleted cell cell-2'),
      ...textEvents('Removed the cell.', 'mock-message-2'),
      successResult('Removed the cell.'),
    ],
  })

  await submitPrompt(Command, 'Remove the second cell')

  const tool = Locator('.ClaudeToolCall')
  const summary = tool.locator('.ClaudeToolSummary')
  const removed = tool.locator('.ClaudeNotebookCellRemoved')
  const preview = tool.locator('.ClaudeWritePreview')
  const result = tool.locator('.ClaudeToolResult')
  // A deleted cell shows the notebook and the cell as removed, without source.
  await expect(summary).toHaveText('/workspace/demo.ipynb:cell-2')
  await expect(removed).toHaveText('Removed')
  await expect(preview).toHaveCount(0)
  await expect(result).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
