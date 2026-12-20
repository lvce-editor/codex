import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  subagentToolUseEvent,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.subagent-parallel'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Two subagents work at the same time, so their events interleave. Their
  // partial messages both number their content blocks from 0.
  await useMockDataAndShowClaude(Command, {
    events: [
      {
        event: { message: { id: 'mock-message-1' }, type: 'message_start' },
        type: 'stream_event',
      },
      ...toolUseEvents('agent-1', 'Agent', { description: 'Read a.js', prompt: 'Read a.js' }),
      {
        event: {
          content_block: { id: 'agent-2', input: {}, name: 'Agent', type: 'tool_use' },
          index: 2,
          type: 'content_block_start',
        },
        type: 'stream_event',
      },
      {
        event: {
          delta: { partial_json: JSON.stringify({ description: 'Read b.js', prompt: 'Read b.js' }), type: 'input_json_delta' },
          index: 2,
          type: 'content_block_delta',
        },
        type: 'stream_event',
      },
      ...textEvents('', 'mock-subagent-1', 'agent-1').slice(0, 2),
      ...textEvents('', 'mock-subagent-2', 'agent-2').slice(0, 2),
      ...textEvents('Reading a.js', 'mock-subagent-1', 'agent-1').slice(2),
      ...textEvents('Reading b.js', 'mock-subagent-2', 'agent-2').slice(2),
      subagentToolUseEvent('agent-2', 'read-b', 'Read', { file_path: '/workspace/b.js' }),
      subagentToolUseEvent('agent-1', 'read-a', 'Read', { file_path: '/workspace/a.js' }),
      toolResultEvent('read-b', 'b', false, 'agent-2'),
      toolResultEvent('read-a', 'a', false, 'agent-1'),
      toolResultEvent('agent-2', 'b.js has 1 line.'),
      toolResultEvent('agent-1', 'a.js has 1 line.'),
      ...textEvents('Both files have 1 line.', 'mock-message-2'),
      successResult('Both files have 1 line.'),
    ],
  })

  await submitPrompt(Command, 'Read a.js and b.js with two subagents')

  const agents = Locator('.ClaudeAgentCall')
  const first = agents.nth(0)
  const second = agents.nth(1)
  const status = Locator('.ClaudeRunStatus')
  const firstSummary = first.locator('.ClaudeAgentHeader .ClaudeToolSummary')
  const secondSummary = second.locator('.ClaudeAgentHeader .ClaudeToolSummary')
  // The top-level blocks: tool calls, agent cards and plain text.
  const topLevelItems = Locator('.ClaudeTimeline > *')
  await expect(status).toHaveText('')
  await expect(agents).toHaveCount(2)
  await expect(firstSummary).toHaveText('Read a.js')
  await expect(secondSummary).toHaveText('Read b.js')

  await clickButton(Command, 'toggleTool:agent-1')
  await clickButton(Command, 'toggleTool:agent-2')

  const firstText = first.locator('.ClaudeAgentChildren > .ClaudeAssistantText')
  const secondText = second.locator('.ClaudeAgentChildren > .ClaudeAssistantText')
  const firstTools = first.locator('.ClaudeAgentChildren > .ClaudeToolCall .ClaudeToolSummary')
  const secondTools = second.locator('.ClaudeAgentChildren > .ClaudeToolCall .ClaudeToolSummary')
  await expect(firstText).toHaveText('Reading a.js')
  await expect(secondText).toHaveText('Reading b.js')
  await expect(firstTools).toHaveText('/workspace/a.js')
  await expect(secondTools).toHaveText('/workspace/b.js')
  await expect(topLevelItems).toHaveCount(3)
}
