import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.new-chat'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command)
  await submitPrompt(Command, 'Hello')
  const output = Locator('.ClaudeAssistantText')
  await expect(output).toHaveText('Mock Claude received: Hello')

  await Command.executeExtensionCommand('claude.newChat')

  const emptyTitle = Locator('.ClaudeEmptyTitle')
  await expect(output).toHaveCount(0)
  await expect(emptyTitle).toBeVisible()

  await submitPrompt(Command, 'Fresh start')
  await expect(output).toHaveText('Mock Claude received: Fresh start')
}
