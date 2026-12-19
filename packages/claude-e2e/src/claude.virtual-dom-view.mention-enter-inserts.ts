import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-enter-inserts'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeMentionMenu')
  const outputs = Locator('.ClaudeAssistantText')
  const userMessages = Locator('.ClaudeUserMessage')

  await focusPrompt(Command)
  await setPrompt(Command, 'Explain @mat')
  await expect(menu).toBeVisible()

  // Enter inserts the highlighted file, closes the picker and does not send the prompt.
  await KeyBoard.press('Enter')
  await expect(prompt).toHaveValue('Explain @math.js ')
  await expect(menu).toHaveCount(0)
  await expect(userMessages).toHaveCount(0)
  await expect(outputs).toHaveCount(0)

  // Tab inserts the file too.
  await setPrompt(Command, 'Read @REA')
  await expect(menu).toBeVisible()
  await KeyBoard.press('Tab')
  await expect(prompt).toHaveValue('Read @README.md ')
  await expect(menu).toHaveCount(0)
  await expect(userMessages).toHaveCount(0)
}
