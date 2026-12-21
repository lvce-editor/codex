import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-fuzzy-special-chars'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('compact', 'Free up context by summarizing the conversation so far'),
      cliCommand('model', 'Set the AI model for Claude Code', '', '<model>'),
    ],
  })

  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const noMatch = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatch')
  const noMatchText = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatchText')
  const firstLabel = Locator('.ClaudeSlashItem .ClaudeSlashItemLabel').nth(0)

  // The query is literal text: a parenthesis is not a pattern and does not crash the menu.
  await focusPrompt(Command)
  await setPrompt(Command, '/(')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(0)
  await expect(noMatch).toHaveCount(1)
  await expect(noMatchText).toHaveText('No matching commands')

  await setPrompt(Command, '/.*')
  await expect(items).toHaveCount(0)
  await expect(noMatchText).toHaveText('No matching commands')

  // The literal query still matches normally after the special characters.
  await setPrompt(Command, '/mo')
  await expect(firstLabel).toHaveText('/model')
}
