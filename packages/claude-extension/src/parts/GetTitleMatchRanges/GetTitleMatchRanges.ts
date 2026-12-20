import type { TitleMatch } from '../ChatHistory/ChatHistory.ts'

/**
The parts of a title that the search text matches: every occurrence of the
trimmed text, ignoring case. The text is taken literally, so characters such
as ( or .* match themselves. Occurrences do not overlap. Empty when the text
is blank or does not occur. Each part is compared on its own slice of the
title, so the indexes always refer to the title itself.
*/
export const getTitleMatchRanges = (title: string, filter: string): readonly TitleMatch[] => {
  const query = filter.trim().toLowerCase()
  if (!query) {
    return []
  }
  const matches: TitleMatch[] = []
  let start = 0
  while (start + query.length <= title.length) {
    const end = start + query.length
    if (title.slice(start, end).toLowerCase() === query) {
      matches.push({ end, start })
      start = end
    } else {
      start++
    }
  }
  return matches
}
