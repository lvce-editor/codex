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

export const name = 'claude.virtual-dom-view.tool-summary-bash-description'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Counting the commits.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'git log -5', description: 'Count commits' }),
      toolResultEvent('tool-1', 'abc123 first\ndef456 second'),
      ...textEvents('There are five commits.', 'mock-message-2'),
      successResult('There are five commits.'),
    ],
  })

  await submitPrompt(Command, 'Count the commits')

  // The description is the header; the command is in the IN row below it.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('Bash')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(toolSummary).toHaveText('Count commits')
  // The IN row shows the command while the row is collapsed.
  const row = tool.locator('.ClaudeToolRow')
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  const toolCommand = tool.locator('.ClaudeBashCommand')
  await expect(toolCommand).toHaveText('git log -5')
}
