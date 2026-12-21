import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-no-match-enter'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const noMatch = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatch')
  const userMessage = Locator('.ClaudeUserMessage')
  const output = Locator('.ClaudeAssistantText')

  // With the No matching commands row, Enter sends the typed text to the CLI.
  await focusPrompt(Command)
  await setPrompt(Command, '/xyz')
  await expect(noMatch).toHaveText('No matching commands')
  await KeyBoard.press('Enter')
  await expect(input).toHaveValue('')
  await expect(userMessage).toHaveCount(1)
  await expect(output).toHaveText('Mock Claude received: /xyz')
  await expect(menu).toHaveCount(0)
}
