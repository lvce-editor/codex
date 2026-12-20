import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-mid-text-opens'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // A slash typed after a space in the middle of text opens the menu, like at
  // the start of the prompt.
  await focusPrompt(Command)
  await setPrompt(Command, 'hello /')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(15)
  await expect(selected).toHaveText('Attach file…')
  await expect(input).toHaveValue('hello /')

  // Typing after the slash filters the commands.
  await setPrompt(Command, 'hello /mod')
  await expect(items).toHaveCount(2)
  await expect(selected).toHaveText('Switch model')

  // A space after the query closes the menu.
  await setPrompt(Command, 'hello /mod ')
  await expect(menu).toHaveCount(0)

  // Escape closes the menu and keeps the prompt.
  await setPrompt(Command, 'hello /')
  await expect(menu).toBeVisible()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('hello /')
}
