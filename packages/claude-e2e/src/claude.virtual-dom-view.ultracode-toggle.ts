// cspell:ignore ultracode

import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.ultracode-toggle'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const modelMenu = Locator('.ClaudeModelMenu')
  const ultracodeRow = Locator('#ClaudeModelItem-ultracode-on')
  const ultracodeSwitchOn = Locator('.ClaudeModelUltracode .ClaudeModelSwitchOn')
  const modelButtonLabel = Locator('.ClaudeModelButtonLabel')

  // The Ultracode switch is below the effort levels and starts off.
  await clickButton(Command, 'toggleModelMenu')
  await expect(ultracodeRow).toHaveAttribute('aria-checked', 'false')
  await expect(ultracodeRow).toHaveText('Ultracode')
  await expect(ultracodeSwitchOn).toHaveCount(0)

  // A click turns it on and closes the menu, like the other rows.
  await clickButton(Command, 'modelChoice:ultracode:on')
  await expect(modelMenu).toHaveCount(0)
  await expect(modelButtonLabel).toHaveText('Default')

  // The chosen switch is shown on again when the menu opens.
  await clickButton(Command, 'toggleModelMenu')
  await expect(ultracodeRow).toHaveAttribute('aria-checked', 'true')
  await expect(ultracodeSwitchOn).toHaveCount(1)

  // A second click turns it off again, so the next tests start without it.
  await clickButton(Command, 'modelChoice:ultracode:on')
  await clickButton(Command, 'toggleModelMenu')
  await expect(ultracodeRow).toHaveAttribute('aria-checked', 'false')
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toHaveCount(0)
}
