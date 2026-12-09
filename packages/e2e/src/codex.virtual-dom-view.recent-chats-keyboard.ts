import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  createSessionUpdatedDaysAgo,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.recent-chats-keyboard'

export const test: Test = async ({ Command, expect, KeyBoard, Locator }) => {
  await useMockDataAndShowCodex(Command, [
    createSessionUpdatedDaysAgo(1, 'Disable local search in dotfiles', 30),
    createSessionUpdatedDaysAgo(2, 'Add Copilot app installer', 20),
    createSessionUpdatedDaysAgo(3, 'Mark AI apps apt-hold', 10),
  ])

  const picker = Locator('.CodexRecentChats')
  const selected = Locator(
    '.CodexRecentChatsItemSelected .CodexRecentChatsTitle',
  )
  await clickButton(Command, 'toggleRecentChats')
  await expect(picker).toBeVisible()
  await expect(selected).toHaveCount(0)
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Mark AI apps apt-hold')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Add Copilot app installer')
  await KeyBoard.press('ArrowUp')
  await KeyBoard.press('ArrowUp')
  await expect(selected).toHaveText('Disable local search in dotfiles')
  // The search field keeps the focus while the arrow keys move the highlight.
  // This is not asserted with toBeFocused: it only rechecks on DOM mutations,
  // so it times out when the focus is restored after the last mutation, even
  // though the search field is focused then.
  await KeyBoard.press('Escape')
  await expect(picker).toHaveCount(0)

  await clickButton(Command, 'toggleRecentChats')
  await expect(picker).toBeVisible()
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Mark AI apps apt-hold')
  await KeyBoard.press('ArrowDown')
  await expect(selected).toHaveText('Add Copilot app installer')
  await KeyBoard.press('Enter')
  await expect(picker).toHaveCount(0)
  const title = Locator('.CodexTitle')
  await expect(title).toHaveText('Add Copilot app installer')
}
