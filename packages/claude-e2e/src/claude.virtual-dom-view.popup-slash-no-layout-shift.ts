import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.popup-slash-no-layout-shift'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const composer = Locator('.ClaudeComposer')
  const transcript = Locator('.ClaudeTranscript')
  const popup = Locator('.ClaudeComposerPopup')
  const slashMenu = Locator('.ClaudeSlashMenu')
  try {
    // The composer of the 677px high view is 80px high, 10px above the bottom.
    await expect(popup).toHaveCount(0)
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(composer).toHaveJSProperty('offsetHeight', 80)
    await expect(composer).toHaveJSProperty('offsetWidth', 200)
    await expect(transcript).toHaveJSProperty('offsetHeight', 548)

    // Typing / opens the menu above the composer, which keeps its place and
    // size, and so does the transcript.
    await setPrompt(Command, '/')
    await expect(slashMenu).toBeVisible()
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(composer).toHaveJSProperty('offsetHeight', 80)
    await expect(composer).toHaveJSProperty('offsetWidth', 200)
    await expect(transcript).toHaveJSProperty('offsetHeight', 548)

    // The menu has the width of the composer. It is 420px high, its cap, and
    // its bottom is 4px above the top border of the composer: the offsets are
    // relative to the inside of the 1px border.
    await expect(popup).toHaveJSProperty('offsetLeft', -1)
    await expect(popup).toHaveJSProperty('offsetWidth', 200)
    await expect(popup).toHaveJSProperty('offsetHeight', 420)
    await expect(popup).toHaveJSProperty('offsetTop', -425)
    await expect(slashMenu).toHaveJSProperty('offsetHeight', 420)

    // Closing the menu does not move anything either.
    await setPrompt(Command, '')
    await expect(popup).toHaveCount(0)
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(transcript).toHaveJSProperty('offsetHeight', 548)
  } finally {
    // The tests share one page.
    await setPrompt(Command, '')
  }
}
