import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-up'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Explain the parser')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: Explain the parser')

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await expect(input).toHaveValue('')
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Explain the parser')
}
