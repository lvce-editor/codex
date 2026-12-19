import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-up-twice'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const output = Locator('.ClaudeAssistantText')
  await submitPrompt(Command, 'First prompt')
  await expect(output).toHaveText('Mock Claude received: First prompt')
  await submitPrompt(Command, 'Second prompt')
  await expect(output).toHaveCount(2)

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Second prompt')
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('First prompt')
}
