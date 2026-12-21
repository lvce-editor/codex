import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  compactBoundaryEvent,
  compactSummaryEvent,
  submitPrompt,
  successResult,
  textEvents,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.compact-boundary-auto'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The CLI compacts on its own when the context window fills up, and then
  // continues the answer.
  await useMockDataAndShowClaude(Command, {
    events: [
      compactBoundaryEvent('auto', 167_400),
      compactSummaryEvent('Earlier, the parser was renamed.'),
      ...textEvents('Continuing with the tests.'),
      successResult('Continuing with the tests.'),
    ],
  })

  await submitPrompt(Command, 'Add the tests')

  const label = Locator('.ClaudeCompactBoundary .ClaudeCompactLabel')
  const answer = Locator('.ClaudeAssistantText')
  await expect(label).toHaveText('Compacted · auto · from 167k tokens')
  await expect(answer).toHaveText('Continuing with the tests.')
}
