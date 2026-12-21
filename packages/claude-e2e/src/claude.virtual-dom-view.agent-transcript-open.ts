import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  agentToolUseEvents,
  clickButton,
  submitPrompt,
  subagentTextEvent,
  subagentToolUseEvent,
  successResult,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.agent-transcript-open'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...agentToolUseEvents('agent-1', 'Count lines in math.js'),
      subagentTextEvent('agent-1', 'Reading the file.'),
      subagentToolUseEvent('agent-1', 'read-1', 'Read', { file_path: '/workspace/math.js' }),
      toolResultEvent('read-1', '1\texport const add = (a, b) => a + b', false, 'agent-1'),
      toolResultEvent('agent-1', 'math.js has 1 line.'),
      ...textEvents('math.js has 1 line.', 'mock-message-2'),
      successResult('math.js has 1 line.'),
    ],
  })

  await submitPrompt(Command, 'Use a subagent to count the lines of math.js')

  const agent = Locator('.ClaudeAgentCall')
  const header = agent.locator('.ClaudeAgentHeader')
  const transcriptButton = agent.locator('.ClaudeAgentTranscriptButton')
  const childItems = agent.locator('.ClaudeAgentChildren > *')
  const firstChild = childItems.nth(0)
  const secondChildName = childItems.nth(1).locator('.ClaudeToolName')
  // The activity of the subagent is hidden until the transcript is opened.
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await expect(childItems).toHaveCount(0)
  await expect(transcriptButton).toHaveAttribute('title', 'Open transcript')

  await clickButton(Command, 'openAgentTranscript:agent-1')

  // The subagent messages and tool calls are shown.
  await expect(header).toHaveAttribute('aria-expanded', 'true')
  await expect(childItems).toHaveCount(2)
  await expect(firstChild).toHaveText('Reading the file.')
  await expect(secondChildName).toHaveText('Read')

  // Opening the transcript again keeps it open; the button does not toggle
  // the row like its header does.
  await clickButton(Command, 'openAgentTranscript:agent-1')

  await expect(header).toHaveAttribute('aria-expanded', 'true')
  await expect(childItems).toHaveCount(2)
}
