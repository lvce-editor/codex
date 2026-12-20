import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { cliCommand, focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-help-list-escape'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    commands: [cliCommand('compact', 'Free up context'), cliCommand('review-pr', 'Review a pull request', 'user')],
  })

  const input = Locator('.ClaudeInput')
  const quickPickItems = Locator('.QuickPickItem')
  const userMessages = Locator('.ClaudeUserMessage')

  await focusPrompt(Command)
  await setPrompt(Command, '/help')
  await KeyBoard.press('Enter')
  await expect(quickPickItems).toHaveCount(2)

  // Escape closes the list without running a command, and the prompt keeps the focus.
  await KeyBoard.press('Escape')
  await expect(quickPickItems).toHaveCount(0)
  await expect(userMessages).toHaveCount(0)
  await expect(input).toBeFocused()
}
