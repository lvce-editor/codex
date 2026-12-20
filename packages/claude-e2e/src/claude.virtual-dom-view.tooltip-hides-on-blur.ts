import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tooltip-hides-on-blur'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const addTooltip = Locator('.ClaudeAddButton .ClaudeComposerTooltip')
  const modelTooltip = Locator('.ClaudeModelButton .ClaudeComposerTooltip')

  await focusPrompt(Command)
  await KeyBoard.press('Tab')
  await expect(addTooltip).toBeVisible()

  // Tab on to the Model button: the first tooltip is gone and the next one is shown.
  await KeyBoard.press('Tab')
  await expect(addTooltip).toBeHidden()
  await expect(modelTooltip).toBeVisible()
  await expect(modelTooltip).toHaveText('Switch model or effort')
}
