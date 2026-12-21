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

export const name = 'claude.virtual-dom-view.mcp-result-invalid-json'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Creating the issue.'),
      ...toolUseEvents('tool-1', 'mcp__github__create_issue', { title: 'Bug' }),
      toolResultEvent('tool-1', 'Created issue 42'),
      ...textEvents('The issue is created.', 'mock-message-2'),
      successResult('The issue is created.'),
    ],
  })

  await submitPrompt(Command, 'Create an issue')

  const tool = Locator('.ClaudeToolCall')
  const pre = tool.locator('.ClaudeToolResult')
  const table = tool.locator('.ClaudeToolResultTable')
  // A successful tool call is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(pre).toHaveText('Created issue 42')
  await expect(table).toHaveCount(0)
}
