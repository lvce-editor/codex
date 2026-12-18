import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-cli-command-send'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [
      cliCommand('compact', 'Free up context by summarizing the conversation so far', '', '<optional custom summarization instructions>'),
      cliCommand('model', 'Set the AI model for Claude Code', '', '<model>'),
    ],
  })

  const input = Locator('.ClaudeInput')
  const menu = Locator('.ClaudeSlashMenu')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const outputs = Locator('.ClaudeAssistantText')
  const model = Locator('[name="slash:cli:model"]')

  // Enter sends the highlighted command of the CLI as a prompt.
  await focusPrompt(Command)
  await setPrompt(Command, '/comp')
  await expect(menu).toBeVisible()
  await expect(selected).toHaveText('/compact')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(outputs).toHaveText('Mock Claude received: /compact')

  // A command that needs an argument is put in the prompt instead.
  await focusPrompt(Command)
  await setPrompt(Command, '/mode')
  await expect(model).toBeVisible()
  await clickButton(Command, 'slash:cli:model')
  await expect(menu).toHaveCount(0)
  await expect(input).toHaveValue('/model ')
  await expect(outputs).toHaveCount(1)
}
