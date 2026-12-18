import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { focusPrompt, setPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.slash-rewind'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, QuickPick }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })

  const input = Locator('.ClaudeInput')
  const selected = Locator('.ClaudeSlashItemSelected .ClaudeSlashItemLabel')
  const info = Locator('.ClaudeInfoMessage')
  const statuses = Locator('.ClaudeRunStatus')
  const secondStatus = statuses.nth(1)
  const userMessages = Locator('.ClaudeUserMessage')
  const quickPickItems = Locator('.QuickPickItem')
  const firstQuickPickItem = quickPickItems.nth(0)

  // An empty chat has nothing to rewind to.
  await focusPrompt(Command)
  await setPrompt(Command, '/rew')
  await expect(selected).toHaveText('Rewind')
  await KeyBoard.press('Enter')
  await expect(info).toHaveText('There is no earlier point to rewind to.')

  await submitPrompt(Command, 'First question')
  await expect(statuses).toHaveText('Done')
  await submitPrompt(Command, 'Second question')
  await expect(secondStatus).toHaveText('Done')

  // Rewind offers the prompts, newest first.
  await focusPrompt(Command)
  await setPrompt(Command, '/rewind')
  await KeyBoard.press('Enter')
  await expect(quickPickItems).toHaveCount(2)
  await expect(firstQuickPickItem).toContainText('Second question')

  // Choosing a prompt restores the code and the conversation before it.
  await QuickPick.selectItem('Second question')
  await expect(info).toHaveText('Rewound code to before "Second question".')
  await expect(userMessages).toHaveCount(1)
  await expect(userMessages).toHaveText('First question')
  await expect(input).toHaveValue('Second question')
}
