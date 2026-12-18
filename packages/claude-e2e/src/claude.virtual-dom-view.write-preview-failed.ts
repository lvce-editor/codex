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

export const name = 'claude.virtual-dom-view.write-preview-failed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('write-1', 'Write', { content: 'a\nb\n', file_path: '/workspace/readonly.txt' }),
      toolResultEvent('write-1', 'EACCES: permission denied, open /workspace/readonly.txt', true),
      ...textEvents('The file is read-only.', 'mock-message-2'),
      successResult('The file is read-only.'),
    ],
  })

  await submitPrompt(Command, 'Write readonly.txt')

  const tool = Locator('.ClaudeToolCall')
  const result = tool.locator('.ClaudeToolResult')
  const preview = tool.locator('.ClaudeWritePreview')
  const linesAdded = tool.locator('.ClaudeToolLinesAdded')
  // A failed Write shows its error instead of content it did not write.
  await expect(result).toHaveText('EACCES: permission denied, open /workspace/readonly.txt')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(preview).toHaveCount(0)
  await expect(linesAdded).toHaveCount(0)
}
