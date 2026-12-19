import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.prompt-history-new-chat'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Remember this prompt')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: Remember this prompt')

  await Command.executeExtensionCommand('claude.newChat')
  const emptyTitle = Locator('.ClaudeEmptyTitle')
  await expect(emptyTitle).toBeVisible()

  const input = Locator('.ClaudeInput')
  await focusPrompt(Command)
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('Remember this prompt')
}
