import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-typing-ends-browsing'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Summarize the README')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: Summarize the README')

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Summarize the README')
  // Typing ends browsing, so the typed text is a draft: Arrow Down and Arrow Up
  // leave it alone instead of clearing it or recalling a prompt.
  await setPrompt(Command, 'draft text')
  await expect(input).toHaveValue('draft text')
  await KeyBoard.press('ArrowDown')
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('draft text')
}
