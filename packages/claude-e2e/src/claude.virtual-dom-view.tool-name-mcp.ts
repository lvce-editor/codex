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

export const name = 'claude.virtual-dom-view.tool-name-mcp'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Creating the issue.'),
      ...toolUseEvents('tool-1', 'mcp__github__create_issue', { title: 'Bug' }),
      toolResultEvent('tool-1', 'Created issue #1'),
      ...textEvents('The issue is created.', 'mock-message-2'),
      successResult('The issue is created.'),
    ],
  })

  await submitPrompt(Command, 'Create an issue')

  // An MCP tool shows its server and tool name in words, not the raw name.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('GitHub MCP · create issue')
}
