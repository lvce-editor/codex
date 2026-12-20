import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { blurComposerButton, focusComposerButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tooltip-hides-on-blur'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const shownTooltip = Locator('.ClaudeComposerTooltipShown')

  await focusComposerButton(Command, 'toggleModelMenu')
  await expect(shownTooltip).toHaveAttribute('data-tooltip', 'Switch model or effort')

  // Focus moves on to the Mode button: the Model tooltip is gone and the Mode tooltip is shown.
  await blurComposerButton(Command, 'toggleModelMenu')
  await focusComposerButton(Command, 'togglePermissionMenu')
  await expect(shownTooltip).toHaveCount(1)
  await expect(shownTooltip).toHaveAttribute(
    'data-tooltip',
    'Runs what it judges lower-risk, blocks the rest, rarely asks. Click to change, or press Shift+Tab to switch.',
  )

  // Leaving the composer buttons hides the last tooltip.
  await blurComposerButton(Command, 'togglePermissionMenu')
  await expect(shownTooltip).toHaveCount(0)
}
