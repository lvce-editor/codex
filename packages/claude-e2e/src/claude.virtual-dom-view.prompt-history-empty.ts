import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-empty'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveCount(0)
}
