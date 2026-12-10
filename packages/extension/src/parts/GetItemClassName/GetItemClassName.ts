import type { RecentChatItem } from '../RecentChats/RecentChats.ts'

export const getItemClassName = (
  item: Readonly<RecentChatItem>,
  selected: boolean,
): string =>
  [
    'CodexRecentChatsItem',
    ...(selected ? ['CodexRecentChatsItemSelected'] : []),
    ...(item.current ? ['CodexRecentChatsItemCurrent'] : []),
  ].join(' ')
