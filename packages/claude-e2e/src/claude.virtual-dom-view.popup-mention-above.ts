import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.popup-mention-above'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['src/main.ts', 'src/util.ts', 'README.md'],
  })
  const composer = Locator('.ClaudeComposer')
  const input = Locator('.ClaudeInput')
  const popup = Locator('.ClaudeComposerPopup')
  const mentionMenu = Locator('.ClaudeMentionMenu')
  try {
    await setPrompt(Command, '')
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(input).toHaveJSProperty('offsetTop', 0)

    // Typing @ lists the files above the composer. The prompt stays where it
    // was, at the top of the composer.
    await setPrompt(Command, '@')
    await expect(mentionMenu).toBeVisible()
    await expect(mentionMenu).toContainText('README.md')
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(composer).toHaveJSProperty('offsetHeight', 80)
    await expect(input).toHaveJSProperty('offsetTop', 0)
    // The bottom edge of the list is 4px above the composer, which is 78px
    // high inside its border.
    await expect(popup).toHaveCSS('bottom', '83px')
    await expect(popup).toHaveJSProperty('offsetWidth', 200)

    // A query without a match keeps the place of the list and of the prompt.
    await setPrompt(Command, '@nothing-matches')
    await expect(mentionMenu).toHaveText('No files found')
    await expect(popup).toHaveCSS('bottom', '83px')
    await expect(composer).toHaveJSProperty('offsetTop', 587)
    await expect(input).toHaveJSProperty('offsetTop', 0)
  } finally {
    // The tests share one page.
    await setPrompt(Command, '')
  }
}
