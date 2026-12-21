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

export const name = 'claude.virtual-dom-view.webfetch-failed'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Fetching the page.'),
      ...toolUseEvents('tool-1', 'WebFetch', { prompt: 'Summarize the page.', url: 'https://example.com/missing' }),
      toolResultEvent('tool-1', 'Request failed with status 404', true),
      ...textEvents('The page could not be fetched.', 'mock-message-2'),
      successResult('The page could not be fetched.'),
    ],
  })

  await submitPrompt(Command, 'Fetch the missing page')

  const tool = Locator('.ClaudeToolCall')
  const badge = tool.locator('.ClaudeToolBadge')
  const link = tool.locator('.ClaudeToolFileLink')
  const result = tool.locator('.ClaudeToolResult')
  const fetched = tool.locator('.ClaudeToolFetched')
  await expect(tool).toHaveClass('ClaudeDotFailure')
  await expect(badge).toHaveText('Failed')
  await expect(link).toHaveText('https://example.com/missing')
  await expect(result).toHaveText('Request failed with status 404')
  await expect(fetched).toHaveCount(0)
}
