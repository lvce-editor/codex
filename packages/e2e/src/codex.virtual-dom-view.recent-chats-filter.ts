import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  createSessionUpdatedDaysAgo,
  setRecentChatsFilter,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.recent-chats-filter'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [
    createSessionUpdatedDaysAgo(1, 'Locate Chrome plugin context', 30),
    createSessionUpdatedDaysAgo(2, 'Chrome Browser Connection Check', 20),
    createSessionUpdatedDaysAgo(3, 'Troubleshoot USB mouse', 10),
  ])
  await clickButton(Command, 'toggleRecentChats')

  const items = Locator('.CodexRecentChatsItem')
  const titles = Locator('.CodexRecentChatsTitle')
  const empty = Locator('.CodexRecentChatsEmpty')
  const clear = Locator('.CodexRecentChatsClear')
  await expect(items).toHaveCount(3)
  await expect(clear).toHaveCount(0)

  await setRecentChatsFilter(Command, 'chrome')
  await expect(items).toHaveCount(2)
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  await expect(firstTitle).toHaveText('Chrome Browser Connection Check')
  await expect(secondTitle).toHaveText('Locate Chrome plugin context')
  await expect(clear).toHaveAttribute('aria-label', 'Clear search')

  await setRecentChatsFilter(Command, 'unknown chat')
  await expect(items).toHaveCount(0)
  await expect(empty).toHaveText('No chats found')

  await clickButton(Command, 'clearRecentChatsFilter')
  await expect(items).toHaveCount(3)
  await expect(clear).toHaveCount(0)
}
