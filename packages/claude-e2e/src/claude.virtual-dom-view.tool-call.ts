import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  successResult,
  textEvents,
  toolResultEvent,
  toolUseEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tool-call'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Let me look at the files.'),
      ...toolUseEvents('tool-1', 'Bash', {
        command: 'ls',
        description: 'List files',
      }),
      toolResultEvent('tool-1', 'README.md\npackage.json'),
      ...textEvents('There are two files.', 'mock-message-2'),
      successResult('There are two files.'),
    ],
  })

  await submitPrompt(Command, 'What files are here?')

  // The blocks of the timeline: two plain texts and the tool call.
  const items = Locator('.ClaudeTimeline > *')
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  const toolResult = tool.locator('.ClaudeToolResult')
  const texts = Locator('.ClaudeAssistantText')
  const lastText = texts.nth(1)
  await expect(items).toHaveCount(3)
  await expect(toolName).toHaveText('Bash')
  await expect(toolSummary).toHaveText('List files')
  const toolDetail = tool.locator('.ClaudeToolDetail')
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolDetail).toHaveText('ls')
  await expect(toolResult).toHaveText('README.md\npackage.json')
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  await expect(lastText).toHaveText('There are two files.')
}
