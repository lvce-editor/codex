import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-no-match-row'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('compact', 'Free up context by summarizing the conversation so far')],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const sections = Locator('.ClaudeSlashSection')
  const noMatch = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatch')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')

  // Like in the Claude Code VS Code extension, a typed command without matches
  // keeps the menu open with a single row.
  await focusPrompt(Command)
  await setPrompt(Command, '/xyz')
  await expect(menu).toBeVisible()
  await expect(noMatch).toHaveCount(1)
  await expect(noMatch).toHaveText('No matching commands')
  await expect(noMatch).toHaveAttribute('role', 'option')
  await expect(items).toHaveCount(0)
  await expect(sections).toHaveCount(0)

  // The arrow keys keep the row.
  await KeyBoard.press('ArrowDown')
  await KeyBoard.press('ArrowUp')
  await expect(noMatch).toHaveText('No matching commands')
  await expect(input).toHaveValue('/xyz')

  // A query with matches lists the commands again.
  await setPrompt(Command, '/comp')
  await expect(items).toHaveCount(1)
  await expect(selected).toHaveText('/compact')
  await expect(noMatch).toHaveCount(0)

  // A space after the query closes the menu.
  await setPrompt(Command, '/xyz')
  await expect(noMatch).toHaveCount(1)
  await setPrompt(Command, '/xyz ')
  await expect(menu).toHaveCount(0)

  // A slash in the middle of text without matches closes the menu.
  await setPrompt(Command, '/xy')
  await expect(noMatch).toHaveCount(1)
  await setPrompt(Command, 'hello /xyz')
  await expect(menu).toHaveCount(0)

  // Escape closes the row and keeps the prompt.
  await setPrompt(Command, '/xyz')
  await expect(noMatch).toHaveCount(1)
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('/xyz')
}
