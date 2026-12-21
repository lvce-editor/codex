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

export const name = 'claude.virtual-dom-view.mcp-result-nested'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Creating the issue.'),
      ...toolUseEvents('tool-1', 'mcp__github__create_issue', { title: 'Bug' }),
      toolResultEvent('tool-1', '{"number":42,"labels":{"names":["bug","ui"]}}'),
      ...textEvents('The issue is created.', 'mock-message-2'),
      successResult('The issue is created.'),
    ],
  })

  await submitPrompt(Command, 'Create an issue')

  const tool = Locator('.ClaudeToolCall')
  const rows = tool.locator('.ClaudeToolResultTable tr')
  const labelsKey = rows.nth(1).locator('.ClaudeToolResultKey')
  const labelsValue = rows.nth(1).locator('.ClaudeToolResultValue')
  // A successful tool call is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(rows).toHaveCount(2)
  await expect(labelsKey).toHaveText('labels')
  await expect(labelsValue).toHaveText('{"names":["bug","ui"]}')
}
