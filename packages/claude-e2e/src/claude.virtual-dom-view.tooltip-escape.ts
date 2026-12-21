import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusComposerButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tooltip-escape'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const shownTooltip = Locator('.ClaudeComposerTooltipShown')

  await focusComposerButton(Command, 'toggleModelMenu')
  await expect(shownTooltip).toHaveCount(1)

  // With the tooltip visible, Escape hides it. The button keeps the focus, so a
  // later Escape does not show it again.
  await KeyBoard.press('Escape')
  await expect(shownTooltip).toHaveCount(0)
  await KeyBoard.press('Escape')
  await expect(shownTooltip).toHaveCount(0)
}
