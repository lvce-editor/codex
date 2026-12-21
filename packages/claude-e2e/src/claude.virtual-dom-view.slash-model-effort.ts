import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-model-effort'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const selectedEffortRow = Locator('.ClaudeSlashItemSelected .ClaudeModelEffortLabel')
  const modelMenu = Locator('.ClaudeModelMenu')
  const highlightedEffort = Locator('.ClaudeModelEffortStepSelected')
  const highlighted = Locator('.ClaudeModelItemSelected .ClaudeModelItemLabel')
  const modelMenuWithActive = (key: string): ReturnType<typeof Locator> => Locator(`.ClaudeModelMenu[aria-activedescendant="ClaudeModelItem-${key}"]`)

  // Switch model opens the Model menu at the chosen model.
  await focusPrompt(Command)
  await setPrompt(Command, '/switch')
  await expect(selected).toHaveText('Switch model')
  await KeyBoard.press('Enter')
  await expect(input).toHaveValue('')
  await expect(modelMenu).toBeVisible()
  await expect(modelMenuWithActive('model-default')).toBeVisible()
  await expect(highlighted).toHaveText('Default (recommended)')
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toHaveCount(0)

  // Effort opens the same menu at the chosen effort level.
  await focusPrompt(Command)
  await setPrompt(Command, '/effort')
  await expect(selectedEffortRow).toHaveText('Effort')
  await KeyBoard.press('Enter')
  await expect(modelMenu).toBeVisible()
  await expect(modelMenuWithActive('effort-default')).toBeVisible()
  await expect(highlightedEffort).toHaveAttribute('aria-label', 'Default')
}
