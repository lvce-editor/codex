import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-token-backspace'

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
  await KeyBoard.press('Enter')
  await expect(prompt).toHaveValue('Explain @math.js ')
  await expect(tokens).toHaveText('@math.js')

  // The first Backspace deletes the space after the mention, which stays a
  // token. Backspace types into the prompt, which reports the new text.
  await setPrompt(Command, 'Explain @math.js')
  await expect(tokens).toHaveCount(1)
  await expect(tokens).toHaveText('@math.js')

  // Backspace at the end of the token deletes the whole mention, like in the
  // Claude Code VS Code extension, instead of its last character.
  await setPrompt(Command, 'Explain @math.j')
  await expect(prompt).toHaveValue('Explain ')
  await expect(tokens).toHaveCount(0)

  // Backspace elsewhere deletes one character as usual.
  await setPrompt(Command, 'Explain')
  await expect(prompt).toHaveValue('Explain')

  // The tests share one page.
  await setPrompt(Command, '')
}
