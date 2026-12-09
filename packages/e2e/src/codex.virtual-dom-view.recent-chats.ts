import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  activeStatus,
  clickButton,
  createSessionUpdatedDaysAgo,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.recent-chats'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [
    createSessionUpdatedDaysAgo(1, 'Set up fresh Ubuntu server', 40),
    createSessionUpdatedDaysAgo(2, 'Troubleshoot USB mouse', 8, activeStatus),
    createSessionUpdatedDaysAgo(3, 'New chat', 7),
  ])

  const trigger = Locator('.CodexRecentChatsButton')
  const picker = Locator('.CodexRecentChats')
  const search = Locator('.CodexRecentChatsInput')
  const items = Locator('.CodexRecentChatsItem')
  const titles = Locator('.CodexRecentChatsTitle')
  const times = Locator('.CodexRecentChatsTime')
  const progress = Locator('.CodexRecentChatsProgress')
  await expect(trigger).toHaveAttribute('title', 'Chat history')
  await expect(trigger).toHaveAttribute(
    'aria-label',
    'Recent chats. 1 in progress',
  )
  await expect(picker).toHaveCount(0)

  await clickButton(Command, 'toggleRecentChats')
  await expect(picker).toBeVisible()
  await expect(search).toHaveAttribute('placeholder', 'Search recent chats')
  await expect(items).toHaveCount(3)
  const firstTitle = titles.nth(0)
  const secondTitle = titles.nth(1)
  const thirdTitle = titles.nth(2)
  const firstTime = times.nth(0)
  const secondTime = times.nth(1)
  const thirdTime = times.nth(2)
  await expect(firstTitle).toHaveText('New chat')
  await expect(secondTitle).toHaveText('Troubleshoot USB mouse')
  await expect(thirdTitle).toHaveText('Set up fresh Ubuntu server')
  await expect(firstTime).toHaveText('1w')
  await expect(secondTime).toHaveText('1w')
  await expect(thirdTime).toHaveText('1mo')
  await expect(progress).toHaveCount(1)

  await clickButton(Command, 'recentChat:thread-2')
  await expect(picker).toHaveCount(0)
  const title = Locator('.CodexTitle')
  await expect(title).toHaveText('Troubleshoot USB mouse')

  await clickButton(Command, 'toggleRecentChats')
  const current = Locator('.CodexRecentChatsItemCurrent .CodexRecentChatsTitle')
  await expect(current).toHaveText('Troubleshoot USB mouse')
  await clickButton(Command, 'closeRecentChats')
  await expect(picker).toHaveCount(0)
}
