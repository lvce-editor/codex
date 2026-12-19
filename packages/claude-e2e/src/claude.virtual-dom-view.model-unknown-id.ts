import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-unknown-id'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { defaultModel: 'mystery-model-7' })

  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const secondOutput = outputs.nth(1)
  const defaultDescription = Locator('#ClaudeModelItem-model-default .ClaudeModelItemDescription')

  await submitPrompt(Command, 'Hello')
  await expect(outputs).toHaveText('Mock Claude received: Hello')
  // A model id that the view does not know is shown as it is.
  await expect(modelButtonLabel).toHaveText('mystery-model-7')

  await clickButton(Command, 'toggleModelMenu')
  await expect(defaultDescription).toHaveText('mystery-model-7')
  await clickButton(Command, 'toggleModelMenu')

  // The chat goes on.
  await submitPrompt(Command, 'Again')
  await expect(secondOutput).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: Again')
  await expect(modelButtonLabel).toHaveText('mystery-model-7')
}
