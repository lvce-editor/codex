import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-mid-text-accept'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('compact', 'Free up context by summarizing the conversation so far', '', '<optional custom summarization instructions>'),
      cliCommand('model', 'Set the AI model for Claude Code', '', '<model>'),
    ],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const items = Locator('.ClaudeSlashItem')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const permissionMenu = Locator('.ClaudePermissionMenu')

  // Enter on a command of the CLI replaces only the slash command being typed.
  await focusPrompt(Command)
  await setPrompt(Command, 'hello /mod')
  await expect(menu).toBeVisible()
  await expect(items).toHaveCount(3)
  // The command comes first, so it is highlighted without moving the highlight.
  await expect(selected).toHaveText('/model')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('hello /model ')

  // A command of the CLI without a required argument is not sent in the
  // middle of text: it is put in the prompt as well.
  await setPrompt(Command, 'hello /comp')
  await expect(selected).toHaveText('/compact')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('hello /compact ')
  await expect(outputs).toHaveCount(0)

  // An action of the extension removes the slash command and keeps the text
  // before it, here Modes, which opens the Modes menu.
  await setPrompt(Command, 'hello /modes')
  await expect(selected).toHaveText('Modes')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('hello ')
  await expect(permissionMenu).toBeVisible()
  await clickButton(Command, 'togglePermissionMenu')
  await expect(permissionMenu).toHaveCount(0)
}
