// cspell:ignore ultracode

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.model-menu-arrow-wraps'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const menu = Locator('.ClaudeModelMenu')
  const selectedItem = Locator('.ClaudeModelItemSelected')
  const selectedUltracode = Locator('.ClaudeModelUltracodeSelected')

  try {
    await clickButton(Command, 'toggleModelMenu')
    await expect(selectedItem).toHaveAttribute('id', 'ClaudeModelItem-model-default')

    // ArrowUp on the first row highlights the last row, the Ultracode switch.
    await KeyBoard.press('ArrowUp')
    await expect(selectedUltracode).toHaveAttribute('id', 'ClaudeModelItem-ultracode-on')

    // ArrowDown on the last row highlights the first row again.
    await KeyBoard.press('ArrowDown')
    await expect(selectedItem).toHaveAttribute('id', 'ClaudeModelItem-model-default')
    await expect(menu).toBeVisible()
  } finally {
    await KeyBoard.press('Escape')
    await expect(menu).toHaveCount(0)
  }
}
