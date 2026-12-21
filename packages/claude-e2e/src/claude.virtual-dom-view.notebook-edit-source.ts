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

export const name = 'claude.virtual-dom-view.notebook-edit-source'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('notebook-1', 'NotebookEdit', {
        cell_id: 'cell-1',
        new_source: 'import math\nprint(math.pi)\n',
        notebook_path: '/workspace/demo.ipynb',
      }),
      toolResultEvent('notebook-1', 'Updated cell cell-1 with import math\nprint(math.pi)\n'),
      ...textEvents('Updated the cell.', 'mock-message-2'),
      successResult('Updated the cell.'),
    ],
  })

  await submitPrompt(Command, 'Print pi in the first cell')

  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  const summary = tool.locator('.ClaudeToolSummary')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  const lineNumbers = tool.locator('.ClaudeDiffLineNumber')
  const lineTexts = tool.locator('.ClaudeDiffLineText')
  const result = tool.locator('.ClaudeToolResult')
  const firstNumber = lineNumbers.nth(0)
  const secondNumber = lineNumbers.nth(1)
  const firstLine = lineTexts.nth(0)
  const secondLine = lineTexts.nth(1)
  // Like the Claude Code VS Code extension: "Edit notebook cell
  // demo.ipynb:cell-1" with the new source and its line numbers, instead of
  // "Updated cell cell-1".
  await expect(toolName).toHaveText('Edit notebook cell')
  await expect(summary).toHaveText('/workspace/demo.ipynb:cell-1')
  await expect(lineCount).toHaveText('2 lines')
  await expect(lineTexts).toHaveCount(2)
  await expect(firstNumber).toHaveText('1')
  await expect(secondNumber).toHaveText('2')
  await expect(firstLine).toHaveText('import math')
  await expect(secondLine).toHaveText('print(math.pi)')
  await expect(result).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
