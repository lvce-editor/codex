import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-escape'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeMentionMenu')
  const userMessages = Locator('.ClaudeUserMessage')

  await focusPrompt(Command)
  await setPrompt(Command, 'Explain @mat')
  await expect(menu).toBeVisible()

  // Escape closes the picker, and the typed text stays.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(prompt).toHaveValue('Explain @mat')
  await expect(userMessages).toHaveCount(0)

  // Typing more keeps the picker closed until the prompt changes again.
  await setPrompt(Command, 'Explain @math')
  await expect(menu).toBeVisible()
}
