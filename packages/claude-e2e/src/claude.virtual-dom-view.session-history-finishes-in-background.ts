import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-history-finishes-in-background'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    turns: [{ chunks: ['Part one. ', 'Part two.'], delayMs: 400, prompt: 'Slow task' }],
  })
  const userMessage = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const runningItems = Locator('.ClaudeHistoryItemRunning')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await clickButton(Command, 'newChat')
  await submitPrompt(Command, 'Slow task')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')

  // The task finishes while another chat is shown.
  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:chat-1')
  await expect(userMessage).toHaveText('First chat')
  await clickButton(Command, 'toggleHistory')
  await expect(runningItems).toHaveCount(0)

  await clickButton(Command, 'history:chat-2')
  await expect(userMessage).toHaveText('Slow task')
  await expect(outputs).toHaveText('Part one. Part two.')
  await expect(status).toHaveText('')
}
