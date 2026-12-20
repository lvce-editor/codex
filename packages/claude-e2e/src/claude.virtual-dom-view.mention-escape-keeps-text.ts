import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.mention-escape-keeps-text'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    files: ['math.js', 'README.md'],
  })
  const prompt = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeMentionMenu')

  await Command.executeExtensionCommand('claude.focusInput')
  await expect(prompt).toBeFocused()
  await setPrompt(Command, '@ma')
  await expect(menu).toBeVisible()

  // Escape closes the list, keeps the typed text and leaves the prompt focused.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(prompt).toHaveValue('@ma')
  await expect(prompt).toBeFocused()
}
