import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.popup-add-no-layout-shift'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await setPrompt(Command, '')
  const composer = Locator('.ClaudeComposer')
  const transcript = Locator('.ClaudeTranscript')
  const empty = Locator('.ClaudeEmpty')
  const popup = Locator('.ClaudeComposerPopup')
  const input = Locator('.ClaudeInput')
  const addMenu = Locator('.ClaudeAddMenu')
  const modelMenu = Locator('.ClaudeModelMenu')
  const permissionMenu = Locator('.ClaudePermissionMenu')

  // The welcome text is centered in the transcript (margin: auto 0), so it
  // stays in place while the transcript keeps its place and height. The
  // harness cannot read the position of the text and compare it later, and
  // the position depends on the fonts of the platform.
  await expect(empty).toBeVisible()
  await expect(transcript).toHaveJSProperty('offsetTop', 39)
  await expect(transcript).toHaveJSProperty('offsetHeight', 548)
  await expect(composer).toHaveJSProperty('offsetTop', 587)

  // The + menu opens above the composer, so the welcome text does not move.
  await clickButton(Command, 'toggleAddMenu')
  await expect(addMenu).toBeVisible()
  await expect(empty).toBeVisible()
  await expect(transcript).toHaveJSProperty('offsetTop', 39)
  await expect(transcript).toHaveJSProperty('offsetHeight', 548)
  await expect(composer).toHaveJSProperty('offsetTop', 587)
  await expect(composer).toHaveJSProperty('offsetHeight', 80)
  // Its bottom edge is 4px above the composer, which is 78px high inside its
  // border, and it has the width of the composer.
  await expect(popup).toHaveCSS('bottom', '83px')
  await expect(popup).toHaveJSProperty('offsetWidth', 200)

  // The Model and Mode menus open there too, instead of over the prompt.
  await clickButton(Command, 'toggleModelMenu')
  await expect(modelMenu).toBeVisible()
  await expect(popup).toHaveCSS('bottom', '83px')
  await expect(input).toHaveJSProperty('offsetTop', 0)
  await expect(composer).toHaveJSProperty('offsetTop', 587)
  await expect(transcript).toHaveJSProperty('offsetHeight', 548)
  await clickButton(Command, 'togglePermissionMenu')
  await expect(permissionMenu).toBeVisible()
  await expect(popup).toHaveCSS('bottom', '83px')
  await expect(popup).toHaveJSProperty('offsetWidth', 200)
  await expect(composer).toHaveJSProperty('offsetTop', 587)
  await expect(transcript).toHaveJSProperty('offsetHeight', 548)

  await clickButton(Command, 'closeMenus')
  await expect(popup).toHaveCount(0)
  await expect(transcript).toHaveJSProperty('offsetHeight', 548)
}
