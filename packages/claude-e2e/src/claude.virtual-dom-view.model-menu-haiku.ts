import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-haiku'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The mock CLI reports claude-haiku-5-5 only when it runs with --model haiku.
  await useMockDataAndShowClaude(Command, { defaultModel: 'claude-opus-5-5' })

  const modelMenu = Locator('.ClaudeModelMenu')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const haikuLabel = Locator('#ClaudeModelItem-model-haiku .ClaudeModelItemLabel')
  const checkedModel = Locator('.ClaudeModelItemChecked')

  await clickButton(Command, 'toggleModelMenu')
  await expect(haikuLabel).toHaveText('Haiku')
  await clickButton(Command, 'modelChoice:model:haiku')
  await expect(modelMenu).toHaveCount(0)
  await expect(modelButtonLabel).toHaveText('Haiku')

  await submitPrompt(Command, 'Hello')
  await expect(outputs).toHaveText('Mock Claude received: Hello')
  await expect(modelButtonLabel).toHaveText('Haiku 5.5')

  await clickButton(Command, 'toggleModelMenu')
  await expect(checkedModel).toHaveAttribute('id', 'ClaudeModelItem-model-haiku')
  await expect(haikuLabel).toHaveText('Haiku 5.5')

  // The next tests start with the default model.
  await clickButton(Command, 'modelChoice:model:default')
  await expect(modelButtonLabel).toHaveText('Default')
}
