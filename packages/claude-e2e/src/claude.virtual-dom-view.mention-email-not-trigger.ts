import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-email-not-trigger'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeMentionMenu')

  // An @ inside a word, such as in an email address, does not open the picker.
  await focusPrompt(Command)
  await setPrompt(Command, 'a@b.com')
  await expect(prompt).toHaveValue('a@b.com')
  await expect(menu).toHaveCount(0)
}
