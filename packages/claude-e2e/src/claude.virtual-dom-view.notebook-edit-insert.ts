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

export const name = 'claude.virtual-dom-view.notebook-edit-insert'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('notebook-1', 'NotebookEdit', {
        cell_id: 'cell-1',
        cell_type: 'markdown',
        edit_mode: 'insert',
        new_source: '# Results',
        notebook_path: '/workspace/demo.ipynb',
      }),
      toolResultEvent('notebook-1', 'Inserted cell cell-3 with # Results'),
      ...textEvents('Added a heading.', 'mock-message-2'),
      successResult('Added a heading.'),
    ],
  })

  await submitPrompt(Command, 'Add a heading after the first cell')

  const tool = Locator('.ClaudeToolCall')
  const summary = tool.locator('.ClaudeToolSummary')
  const note = tool.locator('.ClaudeDiffNote')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  const lineText = tool.locator('.ClaudeDiffLineText')
  const lineNumber = tool.locator('.ClaudeDiffLineNumber')
  // An inserted cell has no id in the input, so the card says where it went.
  await expect(summary).toHaveText('/workspace/demo.ipynb')
  await expect(note).toHaveText('Inserted markdown cell after cell-1')
  await expect(lineCount).toHaveText('1 line')
  await expect(lineNumber).toHaveText('1')
  await expect(lineText).toHaveText('# Results')
}
