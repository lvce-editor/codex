import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getResponseBookmarks, type ResponseBookmark } from '../GetResponseBookmarks/GetResponseBookmarks.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { span } from '../Span/Span.ts'

export const responseBookmarksTitle = 'Bookmarks'

export const responseBookmarksEmptyText = 'Bookmark a response with the bookmark button under it to keep it here.'

export const closeResponseBookmarksLabel = 'Close bookmarks'

export const toggleResponseBookmarksName = 'toggleResponseBookmarks'

export const getJumpToBookmarkName = (entryId: string): string => `jumpToBookmark:${entryId}`

const renderItem = (bookmark: Readonly<ResponseBookmark>): TreeNode =>
  element(VirtualDomElements.Button, 'ClaudeMenuItem ClaudeResponseBookmarkItem', [span('ClaudeResponseBookmarkPreview', bookmark.preview)], {
    name: getJumpToBookmarkName(bookmark.entryId),
    onClick: 'handleClick',
    title: bookmark.preview,
  })

const renderHeader = (): TreeNode =>
  div('ClaudeResponseBookmarksHeader', [
    span('ClaudeResponseBookmarksTitle', responseBookmarksTitle),
    element(VirtualDomElements.Button, 'ClaudeResponseBookmarksClose', [span('ClaudeVisuallyHidden', closeResponseBookmarksLabel)], {
      ariaLabel: closeResponseBookmarksLabel,
      name: toggleResponseBookmarksName,
      onClick: 'handleClick',
      title: closeResponseBookmarksLabel,
    }),
  ])

/**
The Bookmarks list of the open chat, opened by the Bookmarks action of the /
menu. It lists the bookmarked responses in the order of the transcript; a click
on one scrolls the transcript to its turn.
*/
export const renderResponseBookmarks = (visible: boolean, entries: readonly ClaudeEntry[], bookmarkedResponses: readonly string[]): TreeNode[] => {
  if (!visible) {
    return []
  }
  const bookmarks = getResponseBookmarks(entries, bookmarkedResponses)
  return [
    div(
      'ClaudeMenu ClaudeResponseBookmarks',
      [renderHeader(), ...(bookmarks.length > 0 ? bookmarks.map(renderItem) : [paragraph('ClaudeHistoryEmpty', responseBookmarksEmptyText)])],
      { ariaLabel: responseBookmarksTitle, role: 'menu' },
    ),
  ]
}
