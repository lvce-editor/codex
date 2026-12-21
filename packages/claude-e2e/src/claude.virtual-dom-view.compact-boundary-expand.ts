import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  compactBoundaryEvent,
  compactSummaryEvent,
  submitPrompt,
  successResult,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.compact-boundary-expand'

// The separator of the first turn, whose compaction is the block at index 0.
const toggle = 'toggleTool:compact:run-1:0'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [compactBoundaryEvent('manual', 36_000), compactSummaryEvent('The user asked to rename the parser.'), successResult('')],
  })

  await submitPrompt(Command, '/compact')

  const button = Locator('.ClaudeCompactToggle')
  const chevron = button.locator('.ClaudeAgentChevron')
  const summary = Locator('.ClaudeCompactSummary')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(chevron).toHaveCount(1)
  await expect(summary).toHaveCount(0)

  // Clicking the separator shows the summary.
  await clickButton(Command, toggle)
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(summary).toHaveText('The user asked to rename the parser.')

  // Clicking it again hides the summary.
  await clickButton(Command, toggle)
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(summary).toHaveCount(0)
}
