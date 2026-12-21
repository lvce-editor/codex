import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, reportPromptSelection, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.alt-enter-newline'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { resultText: 'Done here' })
  const input = Locator('.ClaudeInput')
  const prompts = Locator('.ClaudeUserMessageText')
  const firstPrompt = prompts.nth(0)
  const statuses = Locator('.ClaudeRunStatus')

  // Like Shift+Enter, and like in the Claude Code VS Code extension, Alt+Enter
  // inserts a line break at the caret instead of sending the prompt.
  await focusPrompt(Command)
  await setPrompt(Command, 'a')
  await expect(input).toHaveValue('a')
  await KeyBoard.press('Alt+Enter')
  await expect(input).toHaveValue('a\n')

  // The line break goes where the caret is, also in the middle of the prompt.
  // Setting the prompt puts the caret at its end; wait for that, then move the
  // caret between a and b, as the selectionchange event of the field reports it.
  await setPrompt(Command, 'ab')
  await expect(input).toHaveValue('ab')
  await expect(input).toHaveJSProperty('selectionStart', 2)
  await reportPromptSelection(Command, 'ab', 1, 1)
  await KeyBoard.press('Alt+Enter')
  await expect(input).toHaveValue('a\nb')

  // Nothing was sent: Enter sends the prompt with its line break as the first
  // prompt of the chat.
  await KeyBoard.press('Enter')
  await expect(statuses).toHaveCount(1)
  await expect(firstPrompt).toHaveText('a\nb')
  await expect(prompts).toHaveCount(1)
  await expect(input).toHaveValue('')
}
