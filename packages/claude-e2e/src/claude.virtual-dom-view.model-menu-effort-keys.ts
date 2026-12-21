// cspell:ignore ultracode

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-effort-keys'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const menu = Locator('.ClaudeModelMenu')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')
  const selectedItem = Locator('.ClaudeModelItemSelected')
  const selectedStep = Locator('.ClaudeModelEffortStepSelected')
  const effortValue = Locator('.ClaudeModelEffortValue')
  const selectedUltracode = Locator('.ClaudeModelUltracodeSelected')

  await expect(modelButtonLabel).toHaveText('Default')
  await clickButton(Command, 'toggleModelMenu')
  await expect(selectedItem).toHaveAttribute('id', 'ClaudeModelItem-model-default')

  // The effort levels are one row above the Ultracode switch: ArrowUp twice
  // highlights the chosen level.
  await KeyBoard.press('ArrowUp')
  await expect(selectedUltracode).toHaveCount(1)
  await KeyBoard.press('ArrowUp')
  await expect(selectedStep).toHaveAttribute('id', 'ClaudeModelItem-effort-default')
  await expect(effortValue).toHaveText('(Default)')

  // ArrowRight and ArrowLeft change the effort level, and the menu stays open.
  await KeyBoard.press('ArrowRight')
  await expect(effortValue).toHaveText('(Low)')
  await KeyBoard.press('ArrowRight')
  await expect(effortValue).toHaveText('(Medium)')
  await expect(selectedStep).toHaveAttribute('id', 'ClaudeModelItem-effort-medium')
  await KeyBoard.press('ArrowLeft')
  await expect(effortValue).toHaveText('(Low)')
  await expect(selectedStep).toHaveAttribute('id', 'ClaudeModelItem-effort-low')
  await expect(menu).toBeVisible()
  await expect(modelButtonLabel).toHaveText('Default Low')

  // Enter keeps the level and closes the menu.
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(modelButtonLabel).toHaveText('Default Low')

  // The next tests start with the default effort.
  await clickButton(Command, 'modelChoice:effort:default')
  await expect(modelButtonLabel).toHaveText('Default')
}
