import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { defaultSideBarWidth, resizeSideBar, setPrompt, sideBarSelector, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.popup-narrow-sidebar'

export const test: Test = async ({ Command, expect, Locator }) => {
  const sideBar = Locator(sideBarSelector)
  const root = Locator('.ClaudeRoot')
  const composer = Locator('.ClaudeComposer')
  const popup = Locator('.ClaudeComposerPopup')
  const slashMenu = Locator('.ClaudeSlashMenu')
  try {
    await resizeSideBar(Command, 300)
    await expect(sideBar).toHaveCSS('width', '300px')
    await useMockDataAndShowClaude(Command)

    await setPrompt(Command, '/')
    await expect(slashMenu).toBeVisible()
    // The menu has the width of the composer, which has a 10px margin on both
    // sides, so nothing reaches out of the view.
    await expect(root).toHaveJSProperty('clientWidth', 300)
    await expect(root).toHaveJSProperty('scrollWidth', 300)
    await expect(composer).toHaveJSProperty('offsetWidth', 280)
    await expect(popup).toHaveJSProperty('offsetLeft', -1)
    await expect(popup).toHaveJSProperty('offsetWidth', 280)
    // Long descriptions are cut off inside the menu, which does not scroll
    // sideways.
    await expect(slashMenu).toHaveJSProperty('clientWidth', 278)
    await expect(slashMenu).toHaveJSProperty('scrollWidth', 278)
  } finally {
    // The tests share one page.
    await setPrompt(Command, '')
    await resizeSideBar(Command, defaultSideBarWidth)
  }
}
