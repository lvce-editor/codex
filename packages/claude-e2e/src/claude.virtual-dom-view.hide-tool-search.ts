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

export const name = 'claude.virtual-dom-view.hide-tool-search'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [
      ...textEvents('Loading the search tools.'),
      ...toolUseEvents('tool-1', 'ToolSearch', { max_results: 5, query: 'select:Glob,Grep' }),
      toolResultEvent('tool-1', 'No matching deferred tools found'),
      ...toolUseEvents('tool-2', 'Glob', { pattern: '**/*.test.ts' }),
      toolResultEvent('tool-2', 'src/math.test.ts'),
      ...textEvents('There is one test file.', 'mock-message-2'),
      successResult('There is one test file.'),
    ],
  })

  await submitPrompt(Command, 'Find the test files')

  const texts = Locator('.ClaudeAssistantText')
  const answer = texts.nth(1)
  const tool = Locator('.ClaudeToolCall')
  const toolName = tool.locator('.ClaudeToolName')
  const toolSummary = tool.locator('.ClaudeToolSummary')
  await expect(texts).toHaveCount(2)
  await expect(answer).toHaveText('There is one test file.')
  await expect(tool).toHaveCount(1)
  await expect(toolName).toHaveText('Glob')
  await expect(toolSummary).toHaveText('**/*.test.ts')
}
