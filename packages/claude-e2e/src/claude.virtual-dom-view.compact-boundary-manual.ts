import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  compactBoundaryEvent,
  compactSummaryEvent,
  submitPrompt,
  successResult,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.compact-boundary-manual'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [compactBoundaryEvent('manual', 36_000), compactSummaryEvent('The user asked to rename the parser.'), successResult('')],
  })

  await submitPrompt(Command, '/compact')

  // After /compact, a separator tells that the conversation was compacted.
  const boundary = Locator('.ClaudeCompactBoundary')
  const label = boundary.locator('.ClaudeCompactLabel')
  const summary = boundary.locator('.ClaudeCompactSummary')
  await expect(boundary).toHaveCount(1)
  await expect(label).toHaveText('Compacted · manual · from 36k tokens')
  // The summary is collapsed until the separator is clicked.
  await expect(summary).toHaveCount(0)
}
