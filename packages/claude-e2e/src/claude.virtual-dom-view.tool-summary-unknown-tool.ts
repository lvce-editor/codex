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

export const name = 'claude.virtual-dom-view.tool-summary-unknown-tool'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Calling the tool.'),
      ...toolUseEvents('tool-1', 'MysteryTool', { count: 2, label: 'first string' }),
      toolResultEvent('tool-1', 'done'),
      ...textEvents('The tool is done.', 'mock-message-2'),
      successResult('The tool is done.'),
    ],
  })

  await submitPrompt(Command, 'Call the tool')

  // An unknown tool shows its first string input.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('MysteryTool')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(toolSummary).toHaveText('first string')
}
