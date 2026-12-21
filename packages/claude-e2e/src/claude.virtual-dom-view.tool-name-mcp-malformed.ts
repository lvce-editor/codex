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

export const name = 'claude.virtual-dom-view.tool-name-mcp-malformed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Calling the tool.'),
      ...toolUseEvents('tool-1', 'mcp__github__', { title: 'Bug' }),
      toolResultEvent('tool-1', 'done'),
      ...textEvents('The tool is done.', 'mock-message-2'),
      successResult('The tool is done.'),
    ],
  })

  await submitPrompt(Command, 'Call the tool')

  // An MCP name without a tool part is shown unchanged, and the row still renders.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('mcp__github__')
  // A successful tool call is a collapsed row until it is expanded.
  await clickButton(Command, 'toggleTool:tool-1')
  const toolResult = tool.locator('.ClaudeToolResult')
  await expect(toolResult).toHaveText('done')
}
