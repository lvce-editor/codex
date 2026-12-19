import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-backspace-closes'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeMentionMenu')

  await focusPrompt(Command)
  await setPrompt(Command, 'Explain @')
  await expect(menu).toBeVisible()

  // Deleting the @ leaves no mention being typed, so the picker closes.
  await setPrompt(Command, 'Explain ')
  await expect(prompt).toHaveValue('Explain ')
  await expect(menu).toHaveCount(0)
}
