import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-help-browse'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('compact', 'Free up context'), cliCommand('review-pr', 'Review a pull request', 'user')],
  })

  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const quickPickItems = Locator('.QuickPickItem')
  const userMessages = Locator('.ClaudeUserMessage')

  // /help selects the /help action first, so Enter opens the Slash commands list
  // instead of the View help docs action, which also contains "help".
  await focusPrompt(Command)
  await setPrompt(Command, '/help')
  await expect(selected).toHaveText('/help')
  await KeyBoard.press('Enter')
  await expect(quickPickItems).toHaveCount(2)
  await QuickPick.selectItem('/review-pr')
  await expect(userMessages).toHaveText('/review-pr')

  // View help docs is still reachable by filtering.
  await focusPrompt(Command)
  await setPrompt(Command, '/docs')
  await expect(selected).toHaveText('View help docs')
}
