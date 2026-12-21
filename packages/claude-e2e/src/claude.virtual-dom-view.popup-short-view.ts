import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { getViewUid, setPrompt, setViewHeight, useMockDataAndShowClaude, viewHeight } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.popup-short-view'

export const test: Test = async ({ Command, expect, Locator }) => {
  const root = Locator('.ClaudeRoot')
  const header = Locator('.ClaudeHeader')
  const composer = Locator('.ClaudeComposer')
  const input = Locator('.ClaudeInput')
  const popup = Locator('.ClaudeComposerPopup')
  const slashMenu = Locator('.ClaudeSlashMenu')
  await useMockDataAndShowClaude(Command)
  try {
    await setViewHeight(Command, 400)
    await expect(root).toHaveJSProperty('clientHeight', 400)

    await setPrompt(Command, '/')
    await expect(slashMenu).toBeVisible()
    // The prompt stays visible at the bottom of the view.
    await expect(input).toBeVisible()
    await expect(composer).toHaveJSProperty('offsetTop', 310)
    await expect(composer).toHaveJSProperty('offsetHeight', 80)
    // The menu is capped to the space between the header (35px) and the
    // composer, with a 6px gap below the header: it starts 270px above the
    // inside of the top border of the composer, at 310 + 1 - 270 = 41px.
    await expect(header).toHaveJSProperty('offsetHeight', 35)
    await expect(popup).toHaveJSProperty('offsetHeight', 265)
    await expect(popup).toHaveJSProperty('offsetTop', -270)
    await expect(slashMenu).toHaveJSProperty('offsetHeight', 265)

    // The rest of the commands is reached by scrolling the menu.
    const uid = await getViewUid(Command)
    await Command.execute('Viewlet.applyCommands', [['Viewlet.setProperty', uid, '.ClaudeSlashMenu', 'scrollTop', 100]])
    await expect(slashMenu).toHaveJSProperty('scrollTop', 100)
    await expect(composer).toHaveJSProperty('offsetTop', 310)
  } finally {
    // The tests share one page.
    await setPrompt(Command, '')
    await setViewHeight(Command, viewHeight)
  }
}
