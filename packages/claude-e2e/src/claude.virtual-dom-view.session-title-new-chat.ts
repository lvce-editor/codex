import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-title-new-chat'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    aiTitle: 'Add multiply',
  })
  const title = Locator('.ClaudeTitle')
  const outputs = Locator('.ClaudeAssistantText')
  const userMessage = Locator('.ClaudeUserMessage')

  await submitPrompt(Command, 'Add a multiply function')
  await expect(outputs).toHaveText('Mock Claude received: Add a multiply function')
  await expect(title).toHaveText('Add multiply')

  // A new chat has no title yet.
  await clickButton(Command, 'newChat')
  await expect(outputs).toHaveCount(0)
  await expect(title).toHaveText('Claude Code')
  await expect(title).toHaveAttribute('title', 'Claude Code')

  // The previous chat keeps its title when it is opened again.
  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:chat-1')
  await expect(userMessage).toHaveText('Add a multiply function')
  await expect(title).toHaveText('Add multiply')
}
