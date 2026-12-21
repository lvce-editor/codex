import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-argument-unknown-command'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)

  const input = Locator('.ClaudeInput')
  const outputs = Locator('.ClaudeAssistantText')

  // A command that the CLI does not list is not a Lvce command, so the text is
  // sent unchanged, with its argument.
  await focusPrompt(Command)
  await setPrompt(Command, '/zzz arg')
  await KeyBoard.press('Enter')
  await expect(outputs).toHaveText('Mock Claude received: /zzz arg')
  await expect(input).toHaveValue('')
}
