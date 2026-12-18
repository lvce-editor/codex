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

export const name = 'claude.virtual-dom-view.write-preview-empty'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('write-1', 'Write', { content: '', file_path: '/workspace/.gitkeep' }),
      toolResultEvent('write-1', 'File created successfully at: /workspace/.gitkeep'),
      ...textEvents('Created .gitkeep.', 'mock-message-2'),
      successResult('Created .gitkeep.'),
    ],
  })

  await submitPrompt(Command, 'Create an empty .gitkeep')

  const tool = Locator('.ClaudeToolCall')
  const status = Locator('.ClaudeRunStatus')
  const lastText = Locator('.ClaudeAssistantText')
  const linesAdded = tool.locator('.ClaudeToolLinesAdded')
  const empty = tool.locator('.ClaudeWritePreviewEmpty')
  const lines = tool.locator('.ClaudeDiffLine')
  const result = tool.locator('.ClaudeToolResult')
  await expect(status).toHaveText('Done')
  await expect(linesAdded).toHaveText('+0')
  await expect(empty).toHaveText('Empty file')
  await expect(lines).toHaveCount(0)
  await expect(result).toHaveCount(0)
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  await expect(lastText).toHaveText('Created .gitkeep.')
}
