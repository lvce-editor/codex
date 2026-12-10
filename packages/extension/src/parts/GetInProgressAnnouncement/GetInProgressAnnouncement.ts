export const getInProgressAnnouncement = (count: number): string => {
  if (count === 0) {
    return 'No chats in progress'
  }
  return count === 1 ? '1 chat in progress' : `${count} chats in progress`
}
