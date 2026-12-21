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

export const name = 'claude.virtual-dom-view.subagent-nested'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Like claude 2.1.352 running an Agent tool call in the background.
  await useMockDataAndShowClaude(Command, {
    events: [
      ...agentToolUseEvents('agent-1', 'Count lines in math.js and package.json'),
      taskStartedEvent('agent-1', 'Count lines in math.js and package.json'),
      toolResultEvent('agent-1', 'Async agent launched successfully.\nagentId: task-agent-1'),
      ...textEvents("The subagent is still running. I'll report the line counts when it is done.", 'mock-message-2'),
      subagentToolUseEvent('agent-1', 'read-1', 'Read', { file_path: '/workspace/package.json' }),
      toolResultEvent('read-1', '1\t{\n2\t  "name": "sample"\n3\t}', false, 'agent-1'),
      subagentToolUseEvent('agent-1', 'read-2', 'Read', { file_path: '/workspace/math.js' }),
      toolResultEvent('read-2', '1\texport const add = (a, b) => a + b', false, 'agent-1'),
      subagentTextEvent('agent-1', 'package.json has 3 lines and math.js has 1 line.'),
      taskNotificationEvent('agent-1', 'completed', 'package.json has 3 lines and math.js has 1 line.', 9274),
      ...textEvents('math.js has 1 line and package.json has 3 lines.', 'mock-message-3'),
      successResult('math.js has 1 line and package.json has 3 lines.'),
    ],
  })

  await submitPrompt(Command, 'Use a subagent to count the lines of math.js and package.json')

  const status = Locator('.ClaudeRunStatus')
  // The top-level blocks: tool calls, agent cards and plain text.
  const topLevelItems = Locator('.ClaudeTimeline > *')
  const topLevelTools = Locator('.ClaudeTimeline > .ClaudeToolCall')
  const agent = Locator('.ClaudeAgentCall')
  const childTools = agent.locator('.ClaudeAgentChildren > .ClaudeToolCall')
  const childText = agent.locator('.ClaudeAgentChildren > .ClaudeAssistantText')
  const topLevelToolName = topLevelTools.locator('.ClaudeToolName')
  const answer = Locator('.ClaudeTimeline > .ClaudeAssistantText').nth(1)
  const firstChildSummary = childTools.nth(0).locator('.ClaudeToolSummary')
  const secondChildSummary = childTools.nth(1).locator('.ClaudeToolSummary')
  await expect(status).toHaveText('')
  // The Agent tool call and the two answers of the main agent.
  await expect(topLevelItems).toHaveCount(3)
  await expect(topLevelTools).toHaveCount(1)
  await expect(topLevelToolName).toHaveText('Agent')
  await expect(answer).toHaveText('math.js has 1 line and package.json has 3 lines.')

  await clickButton(Command, 'toggleTool:agent-1')

  await expect(childTools).toHaveCount(2)
  await expect(firstChildSummary).toHaveText('/workspace/package.json')
  await expect(secondChildSummary).toHaveText('/workspace/math.js')
  await expect(childText).toHaveText('package.json has 3 lines and math.js has 1 line.')
  // The subagent activity is not repeated at the top level.
  await expect(topLevelItems).toHaveCount(3)
  await expect(topLevelTools).toHaveCount(1)
}
