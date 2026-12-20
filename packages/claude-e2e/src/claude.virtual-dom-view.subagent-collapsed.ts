import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  agentToolUseEvents,
  clickButton,
  submitPrompt,
  subagentTextEvent,
  subagentToolUseEvent,
  successResult,
  taskNotificationEvent,
  taskStartedEvent,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.subagent-collapsed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...agentToolUseEvents('agent-1', 'Count lines in math.js'),
      taskStartedEvent('agent-1', 'Count lines in math.js'),
      toolResultEvent('agent-1', 'Async agent launched successfully.\nagentId: task-agent-1'),
      subagentTextEvent('agent-1', 'Reading the file.'),
      subagentToolUseEvent('agent-1', 'read-1', 'Read', { file_path: '/workspace/math.js' }),
      toolResultEvent('read-1', '1\texport const add = (a, b) => a + b', false, 'agent-1'),
      taskNotificationEvent('agent-1', 'completed', 'math.js has 1 line.', 9274),
      ...textEvents('math.js has 1 line.', 'mock-message-2'),
      successResult('math.js has 1 line.'),
    ],
  })

  await submitPrompt(Command, 'Use a subagent to count the lines of math.js')

  const agent = Locator('.ClaudeAgentCall')
  const header = agent.locator('.ClaudeAgentHeader')
  const children = agent.locator('.ClaudeAgentChildren')
  // The blocks of the subagent: its tool calls and its plain text.
  const childItems = agent.locator('.ClaudeAgentChildren > *')
  const result = agent.locator('.ClaudeAgentCall > .ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')
  const summary = header.locator('.ClaudeToolSummary')
  const duration = header.locator('.ClaudeAgentDuration')
  const firstChild = childItems.nth(0)
  const secondChildName = childItems.nth(1).locator('.ClaudeToolName')
  await expect(status).toHaveText('')
  // Collapsed, like the Claude Code VS Code extension: one row with the
  // description and how long the subagent worked.
  await expect(summary).toHaveText('Count lines in math.js')
  await expect(duration).toHaveText('9s')
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(children).toHaveCount(0)
  await expect(result).toHaveCount(0)

  await clickButton(Command, 'toggleTool:agent-1')

  await expect(header).toHaveAttribute('aria-expanded', 'true')
  await expect(childItems).toHaveCount(2)
  await expect(firstChild).toHaveText('Reading the file.')
  await expect(secondChildName).toHaveText('Read')
  // The report of the subagent replaces the launch message.
  await expect(result).toHaveText('math.js has 1 line.')

  await clickButton(Command, 'toggleTool:agent-1')

  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(children).toHaveCount(0)
}
