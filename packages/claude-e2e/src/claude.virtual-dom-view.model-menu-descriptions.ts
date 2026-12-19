import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-descriptions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const items = Locator('.ClaudeModelMenu .ClaudeModelItem')
  const descriptions = Locator('.ClaudeModelMenu .ClaudeModelItemDescription')
  const defaultItem = Locator('#ClaudeModelItem-model-default')
  const opusItem = Locator('#ClaudeModelItem-model-opus')
  const fableItem = Locator('#ClaudeModelItem-model-fable')
  const sonnetItem = Locator('#ClaudeModelItem-model-sonnet')
  const haikuItem = Locator('#ClaudeModelItem-model-haiku')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const effortValue = Locator('.ClaudeModelEffortValue')
  const effortSteps = Locator('.ClaudeModelEffortStep')
  const checkedEffort = Locator('.ClaudeModelEffortStepChecked')
  const filledEffort = Locator('.ClaudeModelEffortStepFilled')

  await clickButton(Command, 'toggleModelMenu')

  // Each model row has a description below its name.
  await expect(items).toHaveCount(5)
  await expect(descriptions).toHaveCount(5)
  await expect(defaultItem).toHaveText('Default (recommended)The default model of the Claude CLI✓')
  await expect(opusItem).toHaveText('OpusFor complex work and everyday tasks')
  await expect(fableItem).toHaveText('FableFor your toughest challenges')
  await expect(sonnetItem).toHaveText('SonnetMost efficient for simpler tasks')
  await expect(haikuItem).toHaveText('HaikuFastest for quick answers')

  // The effort levels are one compact row with a step for each level.
  await expect(effortValue).toHaveText('(Default)')
  await expect(effortSteps).toHaveCount(6)
  await clickButton(Command, 'modelChoice:effort:high')
  await expect(modelButtonLabel).toHaveText('Default High')
  await clickButton(Command, 'toggleModelMenu')
  await expect(effortValue).toHaveText('(High)')
  await expect(checkedEffort).toHaveAttribute('aria-label', 'High')
  await expect(filledEffort).toHaveCount(4)

  // The next tests start with the default effort.
  await clickButton(Command, 'modelChoice:effort:default')
  await expect(modelButtonLabel).toHaveText('Default')
}
