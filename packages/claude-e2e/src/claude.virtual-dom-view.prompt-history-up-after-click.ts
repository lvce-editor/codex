import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-up-after-click'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const output = Locator('.ClaudeAssistantText')
  await submitPrompt(Command, 'First prompt')
  await expect(output).toHaveCount(1)
  await submitPrompt(Command, 'Second prompt')
  await expect(output).toHaveCount(2)
  await submitPrompt(Command, 'Third prompt')
  await expect(output).toHaveCount(3)

  // The first Arrow Up right after the prompt got the focus must already show
  // the newest prompt. No check runs between the focus and the key.
  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Third prompt')
}
