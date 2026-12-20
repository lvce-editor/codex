import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, focusPrompt, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.message-actions-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  await submitPrompt(Command, 'First question')

  const actionsButton = Locator('.ClaudeMessageActionsButton')
  const menu = Locator('.ClaudeMessageActionsMenu')
  const selected = Locator('.ClaudeMessageActionsItemSelected')

  // Start from the prompt with focus, as the earlier tests may leave the focus elsewhere.
  await focusPrompt(Command)

  // The menu opens with the focus in it and nothing highlighted.
  await clickButton(Command, 'messageActions:run-1')
  await expect(menu).toBeVisible()
  await expect(menu).toBeFocused()
  await expect(selected).toHaveCount(0)

  // Down highlights an action. Which action is checked by the unit tests of
  // moveMessageMenuSelection: the first one from no highlight. The e2e check
  // stays tolerant, because the runners can deliver a repeated arrow key.
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveCount(1)

  // Escape closes the menu and gives the focus back to its button.
  await KeyBoard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(actionsButton).toBeFocused()
}
