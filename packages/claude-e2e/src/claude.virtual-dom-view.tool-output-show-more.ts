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

export const name = 'claude.virtual-dom-view.tool-output-show-more'

const lines = Array.from({ length: 200 }, (_, index) => `line ${index}`)
const clampedText = lines.slice(0, 8).join('\n')

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Reading the log.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'cat big.log' }),
      toolResultEvent('tool-1', lines.join('\n')),
      ...textEvents('The log is long.', 'mock-message-2'),
      successResult('The log is long.'),
    ],
  })

  await submitPrompt(Command, 'Show the log')

  const tool = Locator('.ClaudeToolCall')
  const toolResult = tool.locator('.ClaudeToolResult')
  const toggle = tool.locator('.ClaudeToolResultToggle')
  // Long output shows its first lines only.
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText(clampedText)
  await expect(toggle).toHaveText('Show more')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await clickButton(Command, 'toggleTool:result:tool-1')
  await expect(toolResult).toHaveText(lines.join('\n'))
  await expect(toggle).toHaveText('Show less')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')

  await clickButton(Command, 'toggleTool:result:tool-1')
  await expect(toolResult).toHaveText(clampedText)
  await expect(toggle).toHaveText('Show more')
}
