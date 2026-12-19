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

export const name = 'claude.virtual-dom-view.edit-diff-failed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'Edit', {
        file_path: '/src/a.ts',
        new_string: 'const b = 2',
        old_string: 'const b = 1',
      }),
      toolResultEvent('tool-1', '<tool_use_error>String to replace not found in file.\nString: const b = 1</tool_use_error>', true),
      ...textEvents('The edit failed.', 'mock-message-2'),
      successResult('The edit failed.'),
    ],
  })

  await submitPrompt(Command, 'Edit a.ts')

  const tool = Locator('.ClaudeToolCall')
  const toolResult = tool.locator('.ClaudeToolResult')
  const diffCall = Locator('.ClaudeDiffCall')
  const hunks = Locator('.ClaudeDiffHunk')
  const count = Locator('.ClaudeDiffCount')
  await expect(tool).toHaveCount(1)
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(toolResult).toContainText('String to replace not found in file.')
  await expect(diffCall).toHaveCount(0)
  await expect(hunks).toHaveCount(0)
  await expect(count).toHaveCount(0)
}
