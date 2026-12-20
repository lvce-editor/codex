import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-in-path-no-menu'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')

  // A slash at the start of the prompt opens the menu.
  await focusPrompt(Command)
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()

  // A slash inside a path does not open it.
  await setPrompt(Command, 'src/a')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('src/a')

  // Neither does a slash at the end of a word.
  await setPrompt(Command, 'Explain src/')
  await expect(menu).toHaveCount(0)

  // A slash after a space opens the menu again.
  await setPrompt(Command, 'Explain src/ /')
  await expect(menu).toBeVisible()
}
