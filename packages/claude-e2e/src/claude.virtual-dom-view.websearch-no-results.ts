// cspell:ignore websearch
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

export const name = 'claude.virtual-dom-view.websearch-no-results'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Searching the web.'),
      ...toolUseEvents('tool-1', 'WebSearch', { query: 'a page that does not exist' }),
      toolResultEvent('tool-1', 'Web search results for query: "a page that does not exist"\n\nNo links found.'),
      ...textEvents('Nothing was found.', 'mock-message-2'),
      successResult('Nothing was found.'),
    ],
  })

  await submitPrompt(Command, 'Search for a page that does not exist')

  const tool = Locator('.ClaudeToolCall')
  const empty = tool.locator('.ClaudeWebSearchEmpty')
  const links = tool.locator('.ClaudeWebSearchLink')
  const result = tool.locator('.ClaudeToolResult')
  await expect(empty).toHaveText('No results')
  await expect(links).toHaveCount(0)
  await expect(result).toHaveCount(0)
}
