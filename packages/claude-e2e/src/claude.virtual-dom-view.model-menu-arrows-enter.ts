import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-arrows-enter'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeModelMenu')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const selectedItem = Locator('.ClaudeModelItemSelected')

  await expect(modelButtonLabel).toHaveText('Default')
  await clickButton(Command, 'toggleModelMenu')
  await expect(menu).toBeFocused()
  // The chosen model is highlighted first.
  await expect(selectedItem).toHaveAttribute('id', 'ClaudeModelItem-model-default')

  await KeyBoard.press('ArrowDown')
  await expect(selectedItem).toHaveAttribute('id', 'ClaudeModelItem-model-opus')

  // Enter chooses the highlighted model and closes the menu.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(modelButtonLabel).toHaveText('Opus')
  await expect(prompt).toBeFocused()

  // The next tests start with the default model.
  await clickButton(Command, 'toggleModelMenu')
  await clickButton(Command, 'modelChoice:model:default')
  await expect(modelButtonLabel).toHaveText('Default')
}
