import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mode-menu-above'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await setPrompt(Command, 'Explain the build script')
  const composer = Locator('.ClaudeComposer')
  const input = Locator('.ClaudeInput')
  const popup = Locator('.ClaudeComposerPopup')
  const menu = Locator('.ClaudeComposerPopup .ClaudePermissionMenu')
  const keys = Locator('.ClaudePermissionMenuHint .ClaudeKey')
  const firstKey = keys.nth(0)
  const secondKey = keys.nth(1)
  const hintText = Locator('.ClaudePermissionMenuHintText')
  try {
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(input).toHaveJSProperty('offsetTop', 0)

    // Like the Mode menu of the Claude Code VS Code extension, the menu opens
    // in the layer above the composer instead of covering the prompt.
    await clickButton(Command, 'togglePermissionMenu')
    await expect(menu).toBeVisible()
    await expect(popup).toHaveCSS('position', 'absolute')
    // Its bottom edge is 4px above the composer, which is 78px high inside
    // its border, and the menu is the last item of the layer.
    await expect(popup).toHaveCSS('bottom', '83px')
    await expect(popup).toHaveCSS('justify-content', 'flex-end')
    // It has the width of the composer.
    await expect(popup).toHaveJSProperty('offsetWidth', 220)
    await expect(menu).toHaveJSProperty('offsetWidth', 220)
    // The composer and the prompt stay where they were.
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(composer).toHaveJSProperty('offsetHeight', 80)
    await expect(input).toHaveJSProperty('offsetTop', 0)
    await expect(input).toHaveValue('Explain the build script')

    // The shortcut is shown as two key caps.
    await expect(keys).toHaveCount(2)
    await expect(firstKey).toHaveText('Shift')
    await expect(secondKey).toHaveText('Tab')
    await expect(hintText).toHaveText('to switch')

    await clickButton(Command, 'togglePermissionMenu')
    await expect(popup).toHaveCount(0)
  } finally {
    // The tests share one page.
    await setPrompt(Command, '')
  }
}
