import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.message-actions-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  await submitPrompt(Command, 'First question')
  // Message actions run only after the turn is done.
  const statuses = Locator('.ClaudeRunStatus')
  await expect(statuses).toHaveText('')

  const actionsButton = Locator('.ClaudeMessageActionsButton')
  const menu = Locator('.ClaudeMessageActionsMenu')
  const selected = Locator('.ClaudeMessageActionsItemSelected')
  const userMessages = Locator('.ClaudeUserMessage')
  const info = Locator('.ClaudeInfoMessage')

  // Start from the prompt with focus, as the earlier tests may leave the focus elsewhere.
  await focusPrompt(Command)

  // The menu opens with the focus in it and nothing highlighted.
  await clickButton(Command, 'messageActions:run-1')
  await expect(menu).toBeVisible()
  await expect(menu).toBeFocused()
  await expect(selected).toHaveCount(0)

  // Down highlights the first action, and the separator is skipped.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Fork session from here')
  await expect(menu).toHaveAttribute('aria-activedescendant', 'ClaudeMessageActionsItem-fork')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Rewind code to here')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('Fork session from here')

  // Enter runs the highlighted action.
  await KeyBoard.press('ArrowDown')
  await KeyBoard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(info).toHaveText('Rewound code to before "First question".')
  await expect(userMessages).toHaveCount(1)

  // Escape closes a menu and gives the focus back to its button.
  await clickButton(Command, 'messageActions:run-1')
  await expect(menu).toBeVisible()
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(actionsButton).toBeFocused()
}
