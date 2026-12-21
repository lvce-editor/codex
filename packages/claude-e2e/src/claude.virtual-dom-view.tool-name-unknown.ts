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

export const name = 'claude.virtual-dom-view.tool-name-unknown'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Calling the tool.'),
      ...toolUseEvents('tool-1', 'MysteryTool', { count: 2 }),
      toolResultEvent('tool-1', 'done'),
      ...textEvents('The tool is done.', 'mock-message-2'),
      successResult('The tool is done.'),
    ],
  })

  await submitPrompt(Command, 'Call the tool')

  // A tool name without a label is shown unchanged.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('MysteryTool')
}
