import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-token-edit-middle'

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

  // Typing in the middle of the token turns the mention back into plain text,
  // which keeps the typed character.
  await setPrompt(Command, 'Explain @ma-th.js ')
  await expect(tokens).toHaveCount(0)
  await expect(prompt).toHaveValue('Explain @ma-th.js ')

  // Restoring the text does not bring the token back, and Backspace deletes
  // single characters again.
  await setPrompt(Command, 'Explain @math.js')
  await setPrompt(Command, 'Explain @math.j')
  await expect(prompt).toHaveValue('Explain @math.j')
  await expect(tokens).toHaveCount(0)

  // The tests share one page.
  await setPrompt(Command, '')
}
