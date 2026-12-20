import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  agentToolUseEvents,
  submitPrompt,
  successResult,
  taskNotificationEvent,
  taskStartedEvent,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.agents-pill-hidden'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Two subagents run in the background. One completes and the other fails,
  // and the run finishes after both reported that they are done.
  await useMockDataAndShowClaude(Command, {
    events: [
      ...agentToolUseEvents('agent-1', 'Count lines in math.js'),
      taskStartedEvent('agent-1', 'Count lines in math.js'),
      toolResultEvent('agent-1', 'Async agent launched successfully.\nagentId: task-agent-1'),
      ...agentToolUseEvents('agent-2', 'Count words in math.js'),
      taskStartedEvent('agent-2', 'Count words in math.js'),
      toolResultEvent('agent-2', 'Async agent launched successfully.\nagentId: task-agent-2'),
      taskNotificationEvent('agent-1', 'completed', 'math.js has 1 line.', 9274),
      taskNotificationEvent('agent-2', 'failed', 'The subagent failed.', 1500),
      ...textEvents('Both subagents are done.', 'mock-message-2'),
      successResult('Both subagents are done.'),
    ],
  })

  await submitPrompt(Command, 'Count the lines and words of math.js in the background')

  const agents = Locator('.ClaudeAgentCall')
  const status = Locator('.ClaudeRunStatus')
  await expect(status).toHaveText('')
  await expect(agents).toHaveCount(2)
  const pill = Locator('.ClaudeAgentsPill')
  // Neither a completed nor a failed subagent keeps the pill shown.
  await expect(pill).toHaveCount(0)
}
