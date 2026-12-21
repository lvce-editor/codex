import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.popup-animation-rapid-toggle'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const modelMenu = Locator('.ClaudeModelMenu')

  // Five open and close pairs in a row. Each open starts the popup animation
  // again, and no closed menu may stay in the DOM.
  for (let i = 0; i < 5; i++) {
    await clickButton(Command, 'toggleModelMenu')
    await clickButton(Command, 'toggleModelMenu')
  }
  await expect(modelMenu).toHaveCount(0)

  // The menu still opens normally after the rapid toggles.
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toBeVisible()
  await clickButton(Command, 'closeMenus')
  await expect(modelMenu).toHaveCount(0)
}
