import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-browse-commands'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('compact', 'Free up context'), cliCommand('review-pr', 'Review a pull request', 'user')],
  })

  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const quickPickItems = Locator('.QuickPickItem')
  const userMessages = Locator('.ClaudeUserMessage')
  const status = Locator('.ClaudeRunStatus')
  const helpItem = Locator('[name="slash:help"]')

  // Slash commands lists the commands of the CLI in a picker.
  await focusPrompt(Command)
  await setPrompt(Command, '/slash')
  await expect(selected).toHaveText('Slash commands')
  await KeyBoard.press('Enter')
  await expect(quickPickItems).toHaveCount(2)

  // Choosing a command sends it, like choosing it in the / menu.
  await QuickPick.selectItem('/compact')
  await expect(userMessages).toHaveText('/compact')

  // /help opens the same picker.
  await expect(status).toHaveText('Done')
  await focusPrompt(Command)
  await setPrompt(Command, '/help')
  await expect(helpItem).toHaveCount(1)
  await clickButton(Command, 'slash:help')
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('/review-pr')
  await expect(userMessages).toHaveCount(2)
}
