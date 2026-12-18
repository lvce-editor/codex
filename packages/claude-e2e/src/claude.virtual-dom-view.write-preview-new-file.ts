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

export const name = 'claude.virtual-dom-view.write-preview-new-file'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('write-1', 'Write', {
        content: 'export const subtract = (a, b) => a - b\n\nexport const negate = (a) => -a\n',
        file_path: '/workspace/subtract.js',
      }),
      toolResultEvent('write-1', 'File created successfully at: /workspace/subtract.js'),
      ...textEvents('Created subtract.js.', 'mock-message-2'),
      successResult('Created subtract.js.'),
    ],
  })

  await submitPrompt(Command, 'Create subtract.js')

  const tool = Locator('.ClaudeToolCall')
  const linesAdded = tool.locator('.ClaudeToolLinesAdded')
  const lines = tool.locator('.ClaudeDiffLineAdded')
  const lineNumbers = tool.locator('.ClaudeDiffLineNumber')
  const lineTexts = tool.locator('.ClaudeDiffLineText')
  const result = tool.locator('.ClaudeToolResult')
  const toggle = tool.locator('.ClaudeWritePreviewToggle')
  const summary = tool.locator('.ClaudeToolSummary')
  const firstNumber = lineNumbers.nth(0)
  const lastNumber = lineNumbers.nth(2)
  const firstLine = lineTexts.nth(0)
  const emptyLine = lineTexts.nth(1)
  const lastLine = lineTexts.nth(2)
  await expect(summary).toHaveText('/workspace/subtract.js')
  // Like the Claude Code VS Code extension: the new content as added lines
  // with line numbers, instead of "File created successfully".
  await expect(linesAdded).toHaveText('+3')
  await expect(lines).toHaveCount(3)
  await expect(firstNumber).toHaveText('1')
  await expect(lastNumber).toHaveText('3')
  await expect(firstLine).toHaveText('export const subtract = (a, b) => a - b')
  await expect(emptyLine).toHaveText('')
  await expect(lastLine).toHaveText('export const negate = (a) => -a')
  await expect(result).toHaveCount(0)
  await expect(toggle).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
}
