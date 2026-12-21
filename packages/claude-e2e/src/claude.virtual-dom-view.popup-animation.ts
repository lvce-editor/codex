import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.popup-animation'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const modelMenu = Locator('.ClaudeModelMenu')

  // The harness cannot list running animations, so the test checks the
  // computed animation of the menu: the shared popup keyframe for 150ms.
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toBeVisible()
  await expect(modelMenu).toHaveCSS('animation-name', 'ClaudePopupIn')
  await expect(modelMenu).toHaveCSS('animation-duration', '0.15s')

  await clickButton(Command, 'closeMenus')
  await expect(modelMenu).toHaveCount(0)
}
