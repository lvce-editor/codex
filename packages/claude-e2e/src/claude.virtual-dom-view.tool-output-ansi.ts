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

export const name = 'claude.virtual-dom-view.tool-output-ansi'

const escape = '\u{1B}'
const red = `${escape}[31m`
const green = `${escape}[1;32m`
const colored = `${red}red${escape}[0m line\n${green}green${escape}[39m line`

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Running the check.'),
      ...toolUseEvents('tool-1', 'Bash', { command: 'npm test' }),
      toolResultEvent('tool-1', colored),
      ...textEvents('Checked.', 'mock-message-2'),
      successResult('Checked.'),
    ],
  })

  await submitPrompt(Command, 'Run the check')

  // The color codes are removed, not shown as text.
  const toolResult = Locator('.ClaudeToolCall .ClaudeToolResult')
  await clickButton(Command, 'toggleTool:tool-1')
  await expect(toolResult).toHaveText('red line\ngreen line')
}
