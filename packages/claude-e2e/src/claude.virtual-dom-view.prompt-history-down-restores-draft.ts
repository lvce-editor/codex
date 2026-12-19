import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-down-restores-draft'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Summarize the README')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: Summarize the README')

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await setPrompt(Command, 'draft text')
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Summarize the README')
  await KeyBoard.press('ArrowDown')
  await expect(input).toHaveValue('draft text')
}
