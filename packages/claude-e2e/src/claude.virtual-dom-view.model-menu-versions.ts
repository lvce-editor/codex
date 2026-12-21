import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, mockInitializeModels, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-versions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { models: mockInitializeModels })

  const defaultItem = Locator('#ClaudeModelItem-model-default')
  const opusItem = Locator('#ClaudeModelItem-model-opus')
  const fableItem = Locator('#ClaudeModelItem-model-fable')
  const sonnetItem = Locator('#ClaudeModelItem-model-sonnet')
  const haikuItem = Locator('#ClaudeModelItem-model-haiku')
  const items = Locator('.ClaudeModelMenu .ClaudeModelItem')

  // Before any prompt, the rows name the models that the CLI reported.
  await clickButton(Command, 'toggleModelMenu')
  await expect(items).toHaveCount(5)
  await expect(defaultItem).toHaveText('Default (recommended)Opus 5.5✓')
  await expect(opusItem).toHaveText('Opus 5.5For complex work and everyday tasks')
  await expect(fableItem).toHaveText('Fable 5.2For your toughest challenges')
  await expect(sonnetItem).toHaveText('Sonnet 5.5Most efficient for simpler tasks')
  await expect(haikuItem).toHaveText('Haiku 5.5Fastest for quick answers')
  await clickButton(Command, 'toggleModelMenu')
}
