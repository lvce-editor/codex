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

export const name = 'claude.virtual-dom-view.hide-tool-search-only'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...toolUseEvents('tool-1', 'ToolSearch', { max_results: 5, query: 'select:Glob,Grep' }),
      toolResultEvent('tool-1', 'No matching deferred tools found'),
      ...textEvents('No search tools are needed.', 'mock-message-2'),
      successResult('No search tools are needed.'),
    ],
  })

  await submitPrompt(Command, 'Find the test files')

  // The answer text is the only block, so it is the only item of the timeline.
  const items = Locator('.ClaudeAssistantText')
  await expect(items).toHaveCount(1)
  await expect(items).toHaveClass('ClaudeAssistantText')
  await expect(items).toHaveText('No search tools are needed.')
  const tools = Locator('.ClaudeToolCall')
  await expect(tools).toHaveCount(0)
}
