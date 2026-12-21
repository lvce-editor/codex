import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-draft-kept'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Earlier prompt')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: Earlier prompt')

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await setPrompt(Command, 'draft')
  await expect(input).toHaveValue('draft')
  // Arrow Up does not replace a typed draft with a prompt of the history. The
  // second press checks the value after both keys had their chance to act.
  await KeyBoard.press('ArrowUp')
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('draft')
}
