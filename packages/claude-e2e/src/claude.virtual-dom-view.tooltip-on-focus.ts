import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusComposerButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tooltip-on-focus'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  // The tooltip that is shown: only the focused button has one.
  const shownTooltip = Locator('.ClaudeComposerTooltipShown')
  const modelMenu = Locator('.ClaudeModelMenu')

  // Focusing the Model button shows its tooltip.
  await focusComposerButton(Command, 'toggleModelMenu')
  await expect(shownTooltip).toHaveCount(1)
  await expect(shownTooltip).toHaveAttribute('data-tooltip', 'Switch model or effort')
  await expect(shownTooltip).toBeVisible()

  // Opening its menu hides the tooltip while the menu is open.
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toBeVisible()
  await expect(shownTooltip).toHaveCount(0)
}
