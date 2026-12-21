import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-keeps-focus'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('model', 'Set the AI model for Claude Code', '', '<model>')],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const noMatch = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatch')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // Focusing the prompt with the real DOM focus, as the focus command does.
  await Command.executeExtensionCommand('claude.focusInput')
  await expect(input).toBeFocused()

  // Opening the menu with a slash keeps the prompt focused. Losing the focus
  // here would drop every key typed after the slash.
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await expect(input).toBeFocused()

  // Typing on filters the menu, and the prompt keeps the focus.
  await setPrompt(Command, '/model')
  await expect(items).toHaveCount(2)
  await expect(selected).toHaveText('Switch model')
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('/model')

  // The keys of the menu work while the prompt has the focus.
  await setPrompt(Command, '/')
  await expect(menu).toBeVisible()
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Mention file from this project')
  await expect(input).toBeFocused()

  // Escape closes the menu and the prompt keeps the focus.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('/')

  // A query that matches no command shows No matching commands, and the prompt keeps the focus.
  await setPrompt(Command, '/xyz')
  await expect(noMatch).toHaveText('No matching commands')
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('/xyz')
}
