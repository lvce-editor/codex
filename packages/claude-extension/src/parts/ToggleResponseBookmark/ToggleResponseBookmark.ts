/**
Adds the answer of a turn to the bookmarked responses of its chat, or removes
it when it is bookmarked already.
*/
export const toggleResponseBookmark = (bookmarkedResponses: readonly string[], entryId: string): readonly string[] =>
  bookmarkedResponses.includes(entryId) ? bookmarkedResponses.filter((id) => id !== entryId) : [...bookmarkedResponses, entryId]
