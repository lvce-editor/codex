import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { blurPrompt, clickButton, focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-button-opens-menu'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const button = Locator('.ClaudeSlashButton')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  await expect(button).toBeVisible()
  await expect(button).toHaveAttribute('title', 'Show command menu (/)')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(menu).toHaveCount(0)

  // Clicking the / button opens the / menu with all its items, as if a slash
  // was typed, and the prompt gets the focus.
  await clickButton(Command, 'toggleSlashMenu')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(21)
  await expect(selected).toHaveText('Attach file')
  await expect(input).toHaveValue('/')
  await expect(input).toBeFocused()
  await expect(button).toHaveAttribute('aria-expanded', 'true')

  // The view hears of the focus of the prompt after the menu opened, as after
  // a real click. Then the arrow keys move the highlight like for a typed slash.
  await focusPrompt(Command)
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Mention file from this project')

  // Clicking the button again closes the menu.
  await clickButton(Command, 'toggleSlashMenu')
  await expect(menu).toHaveCount(0)
  await expect(button).toHaveAttribute('aria-expanded', 'false')

  // A real click takes the focus from the prompt, and the menu opens before
  // the prompt has the focus again. The keys of the menu work after that.
  await blurPrompt(Command)
  await clickButton(Command, 'toggleSlashMenu')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(21)
  await focusPrompt(Command)
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Mention file from this project')

  // Escape closes it.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(input).toBeFocused()
}
