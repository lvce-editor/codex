import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tooltip-on-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const addTooltip = Locator('.ClaudeAddButton .ClaudeComposerTooltip')

  await focusPrompt(Command)
  await expect(addTooltip).toBeHidden()

  // Tab moves the focus from the prompt to the + button, which shows its tooltip.
  await KeyBoard.press('Tab')
  await expect(addTooltip).toBeVisible()
  await expect(addTooltip).toHaveText('Add')
}
