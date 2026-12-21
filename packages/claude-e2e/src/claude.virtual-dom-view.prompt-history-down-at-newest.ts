import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-down-at-newest'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'First prompt')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: First prompt')
  await submitPrompt(Command, 'Second prompt')
  await expect(output).toHaveCount(2)

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Second prompt')
  // Arrow Down on the newest prompt keeps it shown instead of clearing the
  // prompt. Its effect is checked by the Arrow Up that follows.
  await KeyBoard.press('ArrowDown')
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('First prompt')
}
