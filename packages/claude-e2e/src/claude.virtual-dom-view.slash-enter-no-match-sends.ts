import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-enter-no-match-sends'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('compact', 'Free up context by summarizing the conversation so far'),
      cliCommand('skill-doctor', 'Audit the context cost of skills', 'user'),
    ],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const noMatch = Locator('.ClaudeSlashMenu .ClaudeSlashNoMatch')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const secondOutput = outputs.nth(1)

  // No command matches /nomatch: the menu shows No matching commands, and
  // Enter sends the text to the CLI.
  await focusPrompt(Command)
  await setPrompt(Command, '/nomatch')
  await expect(noMatch).toHaveText('No matching commands')
  await KeyBoard.press('Enter')
  await expect(input).toHaveValue('')
  await expect(menu).toHaveCount(0)
  await expect(outputs).toHaveText('Mock Claude received: /nomatch')

  // /summarizing only matches /compact with its description. The menu lists it,
  // but Enter sends the text instead of running the unrelated command.
  await focusPrompt(Command)
  await setPrompt(Command, '/summarizing')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveText('/compact')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(userMessages).toHaveCount(2)
  await expect(secondOutput).toHaveText('[session mock-session-1, prompt 2] Mock Claude received: /summarizing')
}
