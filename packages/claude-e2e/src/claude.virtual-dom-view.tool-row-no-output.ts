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

export const name = 'claude.virtual-dom-view.tool-row-no-output'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Making the directory.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'mkdir build' }),
      toolResultEvent('tool-1', ''),
      ...textEvents('The directory exists.', 'mock-message-2'),
      successResult('The directory exists.'),
    ],
  })

  await submitPrompt(Command, 'Make the build directory')

  // Without output there is no line count and nothing to expand.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  const row = tool.locator('.ClaudeToolRow')
  const lineCount = tool.locator('.ClaudeToolLineCount')
  const chevron = tool.locator('.ClaudeAgentChevron')
  await expect(tool).toHaveClass('ClaudeDotSuccess')
  await expect(toolName).toHaveText('Bash')
  await expect(row).toHaveCount(0)
  await expect(lineCount).toHaveCount(0)
  await expect(chevron).toHaveCount(0)
}
