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

export const name = 'claude.virtual-dom-view.tool-summary-bash-no-description'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Workspace }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Listing the files.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'ls' }),
      toolResultEvent('tool-1', 'README.md'),
      ...textEvents('There is one file.', 'mock-message-2'),
      successResult('There is one file.'),
    ],
  })

  await submitPrompt(Command, 'List the files')

  // Without a description, the command is the header and also in the IN row.
  const tool = Locator('.ClaudeToolCall')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(toolSummary).toHaveText('ls')
  const toolCommand = tool.locator('.ClaudeBashCommand')
  await expect(toolCommand).toHaveText('ls')
}
