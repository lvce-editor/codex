import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, mockInitializeModels, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-button-effort'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { models: mockInitializeModels })

  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const effortValue = Locator('.ClaudeModelEffortValue')

  // The default effort leaves the effort out of the button.
  await expect(modelButtonLabel).toHaveText('Opus 5.5')

  await clickButton(Command, 'modelChoice:effort:high')
  await expect(modelButtonLabel).toHaveText('Opus 5.5 High')
  await clickButton(Command, 'toggleModelMenu')
  await expect(effortValue).toHaveText('(High)')
  await clickButton(Command, 'toggleModelMenu')

  await clickButton(Command, 'modelChoice:effort:default')
  await expect(modelButtonLabel).toHaveText('Opus 5.5')
}
