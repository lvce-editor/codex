// cspell:ignore ultracode

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-effort-bounds'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const menu = Locator('.ClaudeModelMenu')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const selectedStep = Locator('.ClaudeModelEffortStepSelected')
  const effortValue = Locator('.ClaudeModelEffortValue')
  const selectedUltracode = Locator('.ClaudeModelUltracodeSelected')
  const error = Locator('.ClaudeErrorMessage')

  try {
    await clickButton(Command, 'modelChoice:effort:max')
    await expect(modelButtonLabel).toHaveText('Default Max')
    await clickButton(Command, 'toggleModelMenu')
    await KeyBoard.press('ArrowUp')
    await expect(selectedUltracode).toHaveCount(1)
    await KeyBoard.press('ArrowUp')
    await expect(selectedStep).toHaveAttribute('id', 'ClaudeModelItem-effort-max')

    // At the highest level, ArrowRight keeps the level. Escape comes right
    // after it: whichever key is handled first, the level stays Max.
    await KeyBoard.press('ArrowRight')
    await KeyBoard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(modelButtonLabel).toHaveText('Default Max')
    await expect(error).toHaveCount(0)

    await clickButton(Command, 'toggleModelMenu')
    await expect(effortValue).toHaveText('(Max)')
  } finally {
    // The next tests start with the default effort.
    await clickButton(Command, 'modelChoice:effort:default')
    await expect(modelButtonLabel).toHaveText('Default')
  }
}
