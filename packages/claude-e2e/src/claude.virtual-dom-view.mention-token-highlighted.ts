import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-token-highlighted'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeMentionMenu')
  const tokens = Locator('.ClaudeMentionToken')

  await focusPrompt(Command)
  await setPrompt(Command, 'Explain @mat')
  await expect(menu).toBeVisible()
  // A mention being typed is plain text.
  await expect(tokens).toHaveCount(0)

  // Like the Claude Code VS Code extension, the accepted mention is shown as a
  // token on a blue background behind its text.
  await KeyBoard.press('Enter')
  await expect(prompt).toHaveValue('Explain @math.js ')
  await expect(tokens).toHaveCount(1)
  await expect(tokens).toHaveText('@math.js')
  await expect(tokens).toBeVisible()
  await expect(tokens).toHaveCSS('backgroundColor', 'color(srgb 0.215686 0.580392 1 / 0.3)')

  // Text typed after the mention keeps the token.
  await setPrompt(Command, 'Explain @math.js please')
  await expect(prompt).toHaveValue('Explain @math.js please')
  await expect(tokens).toHaveCount(1)
  await expect(tokens).toHaveText('@math.js')

  // The tests share one page.
  await setPrompt(Command, '')
  await expect(tokens).toHaveCount(0)
}
