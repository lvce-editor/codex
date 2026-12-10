import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.message-actions'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  const userMessages = Locator('.ClaudeUserMessage')
  const outputs = Locator('.ClaudeAssistantText')
  const forkedOutput = outputs.nth(1)
  const followUpOutput = outputs.nth(2)
  const statuses = Locator('.ClaudeRunStatus')
  const secondStatus = statuses.nth(1)
  const actionsButtons = Locator('.ClaudeMessageActionsButton')
  const secondActionsButton = actionsButtons.nth(1)
  const menu = Locator('.ClaudeMessageActionsMenu')
  const menuItems = Locator('.ClaudeMessageActionsItem')
  const forkItem = menuItems.nth(0)
  const rewindItem = menuItems.nth(1)
  const forkAndRewindItem = menuItems.nth(2)
  const input = Locator('.ClaudeInput')
  const info = Locator('.ClaudeInfoMessage')
  const historyItems = Locator('.ClaudeHistoryItem')

  await submitPrompt(Command, 'First question')
  await expect(statuses).toHaveText('Done')
  await submitPrompt(Command, 'Second question')
  await expect(secondStatus).toHaveText('Done')
  await expect(actionsButtons).toHaveCount(2)
  await expect(menu).toHaveCount(0)

  // The button of a prompt opens its message actions.
  await clickButton(Command, 'messageActions:run-2')
  await expect(menu).toBeVisible()
  await expect(secondActionsButton).toHaveAttribute('aria-expanded', 'true')
  await expect(menuItems).toHaveCount(3)
  await expect(forkItem).toHaveText('Fork session from here')
  await expect(rewindItem).toHaveText('Rewind code to here')
  await expect(forkAndRewindItem).toHaveText('Fork session and rewind code')

  // Rewinding code keeps the conversation.
  await clickButton(Command, 'messageAction:rewind:run-2')
  await expect(menu).toHaveCount(0)
  await expect(info).toHaveText('Rewound code to before "Second question".')
  await expect(userMessages).toHaveCount(2)

  // A fork continues before the prompt, with the prompt in the input.
  await clickButton(Command, 'messageActions:run-2')
  await clickButton(Command, 'messageAction:fork:run-2')
  await expect(userMessages).toHaveCount(1)
  await expect(userMessages).toHaveText('First question')
  await expect(input).toHaveValue('Second question')

  await submitPrompt(Command, 'Changed question')
  await expect(outputs).toHaveCount(2)
  await expect(forkedOutput).toHaveText(
    '[forked session-42 at mock-reply-mock-prompt-1] Mock Claude received: Changed question',
  )

  // A follow-up prompt continues the forked session.
  await submitPrompt(Command, 'Follow-up')
  await expect(outputs).toHaveCount(3)
  await expect(followUpOutput).toHaveText(
    '[resumed session-42-fork] Mock Claude received: Follow-up',
  )

  // The chat that was forked stays in the session history.
  await clickButton(Command, 'toggleHistory')
  await expect(historyItems).toHaveCount(2)
}
