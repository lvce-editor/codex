import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  streamingToolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-summary-malformed-input'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  // The input never completes, so it stays invalid JSON.
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Running the command.'),
      ...streamingToolUseEvents('tool-1', 'Bash', ['{"command": "npm te'], 0),
      toolResultEvent('tool-1', 'ok'),
      ...textEvents('It ran.', 'mock-message-2'),
      successResult('It ran.'),
    ],
  })

  await submitPrompt(Command, 'Run the tests')

  // The view renders the tool with its name and no summary, and does not crash.
  const tool = Locator('.ClaudeToolCall')
  await expect(tool).toHaveCount(1)
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('Bash')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(toolSummary).toHaveCount(0)
  const lastText = Locator('.ClaudeAssistantText').nth(1)
  await expect(lastText).toHaveText('It ran.')
}
