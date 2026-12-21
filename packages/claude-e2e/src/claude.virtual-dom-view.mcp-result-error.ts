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

export const name = 'claude.virtual-dom-view.mcp-result-error'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Creating the issue.'),
      ...toolUseEvents('tool-1', 'mcp__github__create_issue', { title: 'Bug' }),
      toolResultEvent('tool-1', '{"message":"Repository not found"}', true),
      ...textEvents('The issue could not be created.', 'mock-message-2'),
      successResult('The issue could not be created.'),
    ],
  })

  await submitPrompt(Command, 'Create an issue')

  const tool = Locator('.ClaudeToolCall')
  const badge = tool.locator('.ClaudeToolBadge')
  const pre = tool.locator('.ClaudeToolResult')
  const table = tool.locator('.ClaudeToolResultTable')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(badge).toHaveText('Failed')
  await expect(pre).toHaveText('{"message":"Repository not found"}')
  await expect(table).toHaveCount(0)
}
