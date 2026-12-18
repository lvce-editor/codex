import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.write-preview-large'

export const test: Test = async ({ Command, expect, Locator }) => {
  const content = Array.from({ length: 500 }, (_, index) => `line ${index + 1}`).join('\n')
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('write-1', 'Write', { content, file_path: '/workspace/large.txt' }),
      toolResultEvent('write-1', 'File created successfully at: /workspace/large.txt'),
      ...textEvents('Created large.txt.', 'mock-message-2'),
      successResult('Created large.txt.'),
    ],
  })

  await submitPrompt(Command, 'Create large.txt')

  const tool = Locator('.ClaudeToolCall')
  const linesAdded = tool.locator('.ClaudeToolLinesAdded')
  const lines = tool.locator('.ClaudeDiffLineAdded')
  const lineTexts = tool.locator('.ClaudeDiffLineText')
  const toggle = tool.locator('.ClaudeWritePreviewToggle')
  const twelfthLine = lineTexts.nth(11)
  const lastLine = lineTexts.nth(499)
  await expect(linesAdded).toHaveText('+500')
  // Clamped to the first lines, with a button to show the rest.
  await expect(lines).toHaveCount(12)
  await expect(twelfthLine).toHaveText('line 12')
  await expect(toggle).toHaveText('Show more')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toHaveAttribute('aria-label', 'Show 488 more lines')

  await clickButton(Command, 'toggleTool:write-1')

  await expect(lines).toHaveCount(500)
  await expect(lastLine).toHaveText('line 500')
  await expect(toggle).toHaveText('Show less')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')

  await clickButton(Command, 'toggleTool:write-1')

  await expect(lines).toHaveCount(12)
  await expect(toggle).toHaveText('Show more')
}
