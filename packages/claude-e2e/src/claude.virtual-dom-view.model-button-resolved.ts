import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-button-resolved'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { defaultModel: 'claude-opus-5-5' })

  const modelButton = Locator('.ClaudeModelButton')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const defaultLabel = Locator('#ClaudeModelItem-model-default .ClaudeModelItemLabel')
  const defaultDescription = Locator('#ClaudeModelItem-model-default .ClaudeModelItemDescription')

  // Before a prompt, the model of the CLI default is not known yet.
  await expect(modelButtonLabel).toHaveText('Default')

  await submitPrompt(Command, 'Hello')
  await expect(outputs).toHaveText('Mock Claude received: Hello')

  // The init event of the turn reports the model that the default resolved to.
  await expect(modelButtonLabel).toHaveText('Opus 5.5')
  await expect(modelButton).toHaveAttribute('aria-label', 'Model: Opus 5.5')

  // The Default row of the Model menu is described with that model.
  await clickButton(Command, 'toggleModelMenu')
  await expect(defaultLabel).toHaveText('Default (recommended)')
  await expect(defaultDescription).toHaveText('Opus 5.5')
  await clickButton(Command, 'toggleModelMenu')
}
