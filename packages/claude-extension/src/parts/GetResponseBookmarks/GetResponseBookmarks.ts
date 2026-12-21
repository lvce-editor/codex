import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import { getResponseText } from '../GetResponseText/GetResponseText.ts'

export interface ResponseBookmark {
  // The id of the turn whose answer is bookmarked.
  readonly entryId: string
  // The start of the answer on one line, shortened to maximumPreviewLength.
  readonly preview: string
}

export const maximumPreviewLength = 80

export const emptyResponsePreview = 'Answer without text'

const whitespaceRegex = /\s+/g

const getPreview = (text: string): string => {
  const line = text.replaceAll(whitespaceRegex, ' ').trim()
  if (!line) {
    return emptyResponsePreview
  }
  return line.length > maximumPreviewLength ? `${line.slice(0, maximumPreviewLength - 1)}…` : line
}

/**
The bookmarked responses of a chat, in the order of its transcript. A bookmark
whose turn is gone is left out.
*/
export const getResponseBookmarks = (entries: readonly ClaudeEntry[], bookmarkedResponses: readonly string[]): ResponseBookmark[] =>
  entries
    .filter((entry) => bookmarkedResponses.includes(entry.id))
    .map((entry) => ({ entryId: entry.id, preview: getPreview(getResponseText(entry)) }))
