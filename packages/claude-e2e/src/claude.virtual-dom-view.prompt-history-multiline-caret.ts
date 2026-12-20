import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-multiline-caret'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Earlier prompt')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: Earlier prompt')

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await setPrompt(Command, 'line one\nline two')
  await expect(input).toHaveValue('line one\nline two')
  // Up moves the caret inside the multi-line text instead of recalling a prompt.
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('line one\nline two')
}
