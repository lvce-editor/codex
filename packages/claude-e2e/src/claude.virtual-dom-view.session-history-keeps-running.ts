import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.session-history-keeps-running'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    turns: [{ chunks: ['Working on it'], hang: true, prompt: 'Long task' }],
  })
  const userMessage = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const status = Locator('.ClaudeRunStatus')
  const runningItem = Locator('.ClaudeHistoryItemRunning')
  const runningTitle = Locator('.ClaudeHistoryItemRunning .ClaudeHistoryItemTitle')
  const spinners = Locator('.ClaudeHistoryItemSpinner')

  await submitPrompt(Command, 'First chat')
  await expect(outputs).toHaveText('Mock Claude received: First chat')
  await clickButton(Command, 'newChat')
  await submitPrompt(Command, 'Long task')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  await expect(outputs).toHaveText('Working on it')

  // Opening another chat from the session history keeps the task running.
  await clickButton(Command, 'toggleHistory')
  await clickButton(Command, 'history:chat-1')
  await expect(userMessage).toHaveText('First chat')
  await expect(status).toHaveText('')

  await clickButton(Command, 'toggleHistory')
  await expect(runningItem).toHaveCount(1)
  await expect(runningTitle).toHaveText('Long task')
  await expect(spinners).toHaveCount(1)

  // Going back shows the task, still running.
  await clickButton(Command, 'history:chat-2')
  await expect(userMessage).toHaveText('Long task')
  await expect(status).toHaveClass('ClaudeRunStatusRunning')
  await expect(outputs).toHaveText('Working on it')

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
}
