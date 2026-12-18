// cspell:ignore multiedit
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

export const name = 'claude.virtual-dom-view.multiedit-diff-failed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Editing the file.'),
      ...toolUseEvents('tool-1', 'MultiEdit', {
        edits: [{ new_string: 'const b = 2', old_string: 'const b = 1' }],
        file_path: '/src/a.ts',
      }),
      toolResultEvent('tool-1', 'String to replace not found in file.', true),
      ...textEvents('The edit failed.', 'mock-message-2'),
      successResult('The edit failed.'),
    ],
  })

  await submitPrompt(Command, 'Edit a.ts')

  const tool = Locator('.ClaudeToolCall')
  const toolResult = tool.locator('.ClaudeToolResult')
  const diffCall = Locator('.ClaudeDiffCall')
  const hunks = Locator('.ClaudeDiffHunk')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(toolResult).toHaveText('String to replace not found in file.')
  await expect(diffCall).toHaveCount(0)
  await expect(hunks).toHaveCount(0)
}
