import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.tooltip-escape'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const addTooltip = Locator('.ClaudeAddButton .ClaudeComposerTooltip')
  const modelTooltip = Locator('.ClaudeModelButton .ClaudeComposerTooltip')

  await focusPrompt(Command)
  await KeyBoard.press('Tab')
  await expect(addTooltip).toBeVisible()

  // Escape hides the tooltip but leaves the focus on the + button.
  await KeyBoard.press('Escape')
  await expect(addTooltip).toBeHidden()

  // The focus is still on the + button, so Tab moves on to the Model button.
  await KeyBoard.press('Tab')
  await expect(modelTooltip).toBeVisible()
  await expect(addTooltip).toBeHidden()
}
