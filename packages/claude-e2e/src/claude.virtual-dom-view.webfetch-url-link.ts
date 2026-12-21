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

export const name = 'claude.virtual-dom-view.webfetch-url-link'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Fetching the page.'),
      ...toolUseEvents('tool-1', 'WebFetch', { prompt: 'Summarize the guide.', url: 'https://example.com/docs/getting-started' }),
      toolResultEvent('tool-1', 'The guide explains how to start.'),
      ...textEvents('The guide explains how to start.', 'mock-message-2'),
      successResult('The guide explains how to start.'),
    ],
  })

  await submitPrompt(Command, 'Fetch the getting started guide')

  const tool = Locator('.ClaudeToolCall')
  const link = tool.locator('.ClaudeToolFileLink')
  const fetched = tool.locator('.ClaudeToolFetched')
  const result = tool.locator('.ClaudeToolResult')
  await expect(link).toHaveText('https://example.com/docs/getting-started')
  await expect(fetched).toHaveText('Fetched')
  await expect(result).toHaveCount(0)
}
