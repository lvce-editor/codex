import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, mockInitializeModels, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-row-effort-slider'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { models: mockInitializeModels })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selectedEffortRow = Locator('.ClaudeSlashItemSelected.ClaudeSlashItemEffort')
  const steps = Locator('#ClaudeSlashItem-effort .ClaudeModelEffortStep')
  const filledSteps = Locator('#ClaudeSlashItem-effort .ClaudeModelEffortStepFilled')
  const effortValue = Locator('#ClaudeSlashItem-effort .ClaudeModelEffortValue')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const modelMenuEffortValue = Locator('.ClaudeModelMenu .ClaudeModelEffortValue')

  // Like in the Claude Code VS Code extension, the Effort row has the effort
  // slider of the Model menu, at the chosen level.
  await focusPrompt(Command)
  await setPrompt(Command, '/effort')
  await expect(selectedEffortRow).toBeVisible()
  await expect(steps).toHaveCount(6)
  await expect(effortValue).toHaveText('(Default)')
  await expect(filledSteps).toHaveCount(1)

  // While the row is highlighted, the right arrow key raises the effort and
  // the menu stays open with the prompt.
  await KeyBoard.press('ArrowRight')
  await expect(effortValue).toHaveText('(Low)')
  await KeyBoard.press('ArrowRight')
  await expect(effortValue).toHaveText('(Medium)')
  await expect(filledSteps).toHaveCount(3)
  await expect(modelButtonLabel).toHaveText('Opus 5.5 Medium')
  await expect(menu).toBeVisible()
  await expect(input).toHaveValue('/effort')

  // The left arrow key lowers it again.
  await KeyBoard.press('ArrowLeft')
  await expect(effortValue).toHaveText('(Low)')
  await expect(modelButtonLabel).toHaveText('Opus 5.5 Low')

  // A click on a step chooses its level, and the menu stays open.
  await clickButton(Command, 'slashChoice:effort:max')
  await expect(effortValue).toHaveText('(Max)')
  await expect(modelButtonLabel).toHaveText('Opus 5.5 Max')
  await expect(menu).toBeVisible()

  // The Model menu shows the same effort.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenuEffortValue).toHaveText('(Max)')
  await clickButton(Command, 'toggleModelMenu')

  // Choosing the default effort again, so the next tests start with it.
  await clickButton(Command, 'modelChoice:effort:default')
  await expect(modelButtonLabel).toHaveText('Opus 5.5')
}
