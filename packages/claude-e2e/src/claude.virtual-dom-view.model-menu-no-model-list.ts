import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-no-model-list'

export const test: Test = async ({ Command, expect, Locator }) => {
  // The initialize response has no model list, so the built-in names are used.
  await useMockDataAndShowClaude(Command)

  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const errorMessage = Locator('.ClaudeErrorMessage')
  const defaultItem = Locator('#ClaudeModelItem-model-default')
  const opusItem = Locator('#ClaudeModelItem-model-opus')

  await expect(modelButtonLabel).toHaveText('Default')
  await clickButton(Command, 'toggleModelMenu')
  await expect(defaultItem).toHaveText('Default (recommended)The default model of the Claude CLI✓')
  await expect(opusItem).toHaveText('OpusFor complex work and everyday tasks')
  await expect(errorMessage).toHaveCount(0)
  await clickButton(Command, 'toggleModelMenu')
}
