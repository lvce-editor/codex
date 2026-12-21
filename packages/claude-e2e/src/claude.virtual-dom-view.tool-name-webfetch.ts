// cspell:ignore webfetch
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

export const name = 'claude.virtual-dom-view.tool-name-webfetch'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Fetching the page.'),
      ...toolUseEvents('tool-1', 'WebFetch', { url: 'https://example.com' }),
      toolResultEvent('tool-1', 'Example Domain'),
      ...textEvents('The page is fetched.', 'mock-message-2'),
      successResult('The page is fetched.'),
    ],
  })

  await submitPrompt(Command, 'Fetch example.com')

  // A built-in tool with a label shows the label instead of its raw name.
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  await expect(toolName).toHaveText('Web fetch')
}
