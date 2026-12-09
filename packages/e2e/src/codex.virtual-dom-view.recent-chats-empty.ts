import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  clickButton,
  useMockDataAndShowCodex,
} from './_codex.virtual-dom-view.shared.ts'

export const name = 'codex.virtual-dom-view.recent-chats-empty'

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowCodex(Command, [])

  const trigger = Locator('.CodexRecentChatsButton')
  const items = Locator('.CodexRecentChatsItem')
  const empty = Locator('.CodexRecentChatsEmpty')
  await expect(trigger).toHaveAttribute(
    'aria-label',
    'Recent chats. 0 in progress',
  )
  await clickButton(Command, 'toggleRecentChats')
  await expect(items).toHaveCount(0)
  await expect(empty).toHaveText('No chats yet')
  await clickButton(Command, 'toggleRecentChats')
  await expect(empty).toHaveCount(0)
}
