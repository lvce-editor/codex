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

export const name = 'claude.virtual-dom-view.websearch-links'

const searchResult =
  'Web search results for query: "lvce editor"\n\nLinks: [{"title":"Lvce Editor","url":"https://lvce.example/"},{"title":"Lvce Docs","url":"https://lvce.example/docs"},{"title":"Lvce Blog","url":"https://lvce.example/blog"}]'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Searching the web.'),
      ...toolUseEvents('tool-1', 'WebSearch', { query: 'lvce editor' }),
      toolResultEvent('tool-1', searchResult),
      ...textEvents('Found three pages.', 'mock-message-2'),
      successResult('Found three pages.'),
    ],
  })

  await submitPrompt(Command, 'Search for lvce editor')

  const tool = Locator('.ClaudeToolCall')
  const summary = tool.locator('.ClaudeToolSummary')
  const links = tool.locator('.ClaudeWebSearchLink')
  const firstLink = links.nth(0)
  const secondLink = links.nth(1)
  const thirdLink = links.nth(2)
  const empty = tool.locator('.ClaudeWebSearchEmpty')
  const result = tool.locator('.ClaudeToolResult')
  await expect(summary).toHaveText('lvce editor')
  await expect(links).toHaveCount(3)
  await expect(firstLink).toHaveText('Lvce Editor')
  await expect(secondLink).toHaveText('Lvce Docs')
  await expect(thirdLink).toHaveText('Lvce Blog')
  await expect(empty).toHaveCount(0)
  await expect(result).toHaveCount(0)
}
