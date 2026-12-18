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

export const name = 'claude.virtual-dom-view.subagent-failure'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...agentToolUseEvents('agent-1', 'Count lines'),
      taskStartedEvent('agent-1', 'Count lines'),
      toolResultEvent('agent-1', 'Async agent launched successfully.'),
      subagentToolUseEvent('agent-1', 'bash-1', 'Bash', { command: 'wc -l math.js' }),
      toolResultEvent('bash-1', 'Permission to use Bash has been denied.', true, 'agent-1'),
      subagentTextEvent('agent-1', 'Bash is denied, so I read the file instead.'),
      taskNotificationEvent('agent-1', 'completed', 'math.js has 1 line.', 4200),
      ...agentToolUseEvents('agent-2', 'Count words'),
      taskStartedEvent('agent-2', 'Count words'),
      toolResultEvent('agent-2', 'Async agent launched successfully.'),
      taskNotificationEvent('agent-2', 'failed', 'The subagent failed.', 1500),
      ...textEvents('math.js has 1 line. Counting words failed.', 'mock-message-2'),
      successResult('math.js has 1 line. Counting words failed.'),
    ],
  })

  await submitPrompt(Command, 'Count lines and words with subagents')

  const agents = Locator('.ClaudeAgentCall')
  const firstAgent = agents.nth(0)
  const secondAgent = agents.nth(1)
  const childTool = firstAgent.locator('.ClaudeAgentChildren > .ClaudeToolCall')
  const childResult = childTool.locator('.ClaudeToolResult')
  const status = Locator('.ClaudeRunStatus')
  const topLevelTools = Locator('.ClaudeTimeline > .ClaudeToolCall')
  await expect(status).toHaveText('Done')
  await expect(agents).toHaveCount(2)
  // The Agent tool calls show their own status.
  await expect(firstAgent).toHaveClass('ClaudeDotSuccess')
  await expect(secondAgent).toHaveClass('ClaudeDotFailure')
  await expect(topLevelTools).toHaveCount(2)

  await clickButton(Command, 'toggleTool:agent-1')

  // The failed tool call of the subagent shows as failed inside its card.
  await expect(childTool).toHaveCount(1)
  await expect(childTool).toHaveClass('ClaudeDotFailure')
  await expect(childResult).toHaveText('Permission to use Bash has been denied.')
  await expect(firstAgent).toHaveClass('ClaudeDotSuccess')
}
