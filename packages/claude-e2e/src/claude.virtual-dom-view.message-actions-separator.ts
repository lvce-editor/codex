import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { clickButton, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.message-actions-separator'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, { sessionId: 'session-42' })
  await submitPrompt(Command, 'First question')

  const menu = Locator('.ClaudeMessageActionsMenu')
  const menuItems = Locator('.ClaudeMessageActionsItem')
  const separator = Locator('.ClaudeMessageActionsSeparator')
  const separatorAfterFork = Locator('.ClaudeMessageActionsItem + .ClaudeMessageActionsSeparator')
  const selected = Locator('.ClaudeMessageActionsItemSelected')

  await clickButton(Command, 'messageActions:run-1')
  await expect(menu).toBeVisible()
  await expect(menuItems).toHaveCount(3)

  // A separator follows the fork action and comes before rewinding.
  await expect(separator).toHaveCount(1)
  await expect(separatorAfterFork).toHaveCount(1)

  // Opening the menu with the mouse highlights nothing.
  await expect(selected).toHaveCount(0)

  // Close the menu again, so that it does not stay open for the next test.
  await clickButton(Command, 'messageActions:run-1')
  await expect(menu).toHaveCount(0)
}
