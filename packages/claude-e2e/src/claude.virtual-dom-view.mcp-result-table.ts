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

export const name = 'claude.virtual-dom-view.mcp-result-table'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Creating the issue.'),
      ...toolUseEvents('tool-1', 'mcp__github__create_issue', { title: 'Bug' }),
      toolResultEvent('tool-1', '{"number":42,"url":"https://github.com/example/repo/issues/42"}'),
      ...textEvents('The issue is created.', 'mock-message-2'),
      successResult('The issue is created.'),
    ],
  })

  await submitPrompt(Command, 'Create an issue')

  const tool = Locator('.ClaudeToolCall')
  const table = tool.locator('.ClaudeToolResultTable')
  const rows = table.locator('tr')
  const numberKey = rows.nth(0).locator('.ClaudeToolResultKey')
  const numberValue = rows.nth(0).locator('.ClaudeToolResultValue')
  const urlKey = rows.nth(1).locator('.ClaudeToolResultKey')
  const urlValue = rows.nth(1).locator('.ClaudeToolResultValue')
  const pre = tool.locator('.ClaudeToolResult')
  // A successful tool call is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(rows).toHaveCount(2)
  await expect(numberKey).toHaveText('number')
  await expect(numberValue).toHaveText('42')
  await expect(urlKey).toHaveText('url')
  await expect(urlValue).toHaveText('https://github.com/example/repo/issues/42')
  await expect(pre).toHaveCount(0)
}
