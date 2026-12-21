import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { compactBoundaryEvent, submitPrompt, successResult, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.compact-boundary-no-summary'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    events: [compactBoundaryEvent('manual', 36_000), successResult('')],
  })

  await submitPrompt(Command, '/compact')

  // Without a summary there is nothing to expand: the separator has no arrow
  // and is not a button.
  const boundary = Locator('.ClaudeCompactBoundary')
  const label = boundary.locator('.ClaudeCompactLabel')
  const toggle = boundary.locator('.ClaudeCompactToggle')
  const chevron = boundary.locator('.ClaudeAgentChevron')
  await expect(label).toHaveText('Compacted · manual · from 36k tokens')
  await expect(boundary).toHaveAttribute('role', 'separator')
  await expect(toggle).toHaveCount(0)
  await expect(chevron).toHaveCount(0)
}
