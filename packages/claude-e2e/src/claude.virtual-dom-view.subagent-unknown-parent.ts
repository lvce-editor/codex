import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  subagentTextEvent,
  subagentToolUseEvent,
  successResult,
  taskNotificationEvent,
  textEvents,
  toolResultEvent,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.subagent-unknown-parent'

export const test: Test = async ({ Command, expect, Locator }) => {
  // Events of a subagent whose Agent tool call the transcript does not have.
  await useMockDataAndShowClaude(Command, {
    events: [
      subagentToolUseEvent('missing-agent', 'bash-1', 'Bash', { command: 'ls' }),
      toolResultEvent('bash-1', 'README.md', false, 'missing-agent'),
      subagentTextEvent('missing-agent', 'There is a README.'),
      taskNotificationEvent('missing-agent', 'completed', 'There is a README.', 1000),
      ...textEvents('Done looking.', 'mock-message-2'),
      successResult('Done looking.'),
    ],
  })

  await submitPrompt(Command, 'List the files')

  // The top-level blocks: tool calls and plain text.
  const items = Locator('.ClaudeTimeline > *')
  const tool = Locator('.ClaudeTimeline > .ClaudeToolCall')
  const status = Locator('.ClaudeRunStatus')
  const agents = Locator('.ClaudeAgentCall')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  const toolResult = tool.locator('.ClaudeToolResult')
  const subagentText = items.nth(1)
  const answer = items.nth(2)
  await expect(status).toHaveText('')
  await expect(agents).toHaveCount(0)
  await expect(items).toHaveCount(3)
  await expect(toolSummary).toHaveText('ls')
  await clickButton(Command, 'toggleTool:bash-1')
  await expect(toolResult).toHaveText('README.md')
  await expect(subagentText).toHaveText('There is a README.')
  await expect(answer).toHaveText('Done looking.')
}
