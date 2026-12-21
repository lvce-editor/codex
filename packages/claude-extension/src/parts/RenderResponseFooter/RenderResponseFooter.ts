import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getResponseText } from '../GetResponseText/GetResponseText.ts'
import { span } from '../Span/Span.ts'

export const copyResponseLabel = 'Copy response'

export const getCopyResponseName = (entryId: string): string => `copyResponse:${entryId}`

/**
Whether the answer of a turn has a copy button: only once the turn finished,
also when it failed or was stopped, and only when Claude wrote text.
*/
export const canCopyResponse = (entry: Readonly<ClaudeEntry>): boolean => entry.status !== 'running' && getResponseText(entry) !== ''

export const bookmarkResponseLabel = 'Bookmark response'

export const removeResponseBookmarkLabel = 'Remove response bookmark'

export const getBookmarkResponseName = (entryId: string): string => `bookmarkResponse:${entryId}`

const renderCopyButton = (entryId: string): TreeNode =>
  element(VirtualDomElements.Button, 'ClaudeResponseAction ClaudeCopyResponseButton', [span('ClaudeVisuallyHidden', copyResponseLabel)], {
    ariaLabel: copyResponseLabel,
    name: getCopyResponseName(entryId),
    onClick: 'handleClick',
    title: copyResponseLabel,
  })

// A toggle: aria-pressed tells whether the answer is in the Bookmarks list.
const renderBookmarkButton = (entryId: string, bookmarked: boolean): TreeNode => {
  const label = bookmarked ? removeResponseBookmarkLabel : bookmarkResponseLabel
  return element(
    VirtualDomElements.Button,
    bookmarked
      ? 'ClaudeResponseAction ClaudeBookmarkResponseButton ClaudeBookmarkResponseButtonActive'
      : 'ClaudeResponseAction ClaudeBookmarkResponseButton',
    [span('ClaudeVisuallyHidden', label)],
    {
      ariaLabel: label,
      ariaPressed: bookmarked,
      name: getBookmarkResponseName(entryId),
      onClick: 'handleClick',
      title: label,
    },
  )
}

/**
The row under a finished answer, like the Claude Code VS Code extension: the
copy and bookmark buttons on the left and the time of the answer on the right.
`time` is empty when no time is shown. `bookmarked` tells whether the answer is
in the Bookmarks list of the chat.
*/
export const renderResponseFooter = (entry: Readonly<ClaudeEntry>, time: string, bookmarked: boolean): TreeNode[] => {
  if (entry.status === 'running') {
    return []
  }
  const copy = canCopyResponse(entry)
  if (!copy && !time) {
    return []
  }
  return [
    div('ClaudeResponseFooter', [
      ...(copy
        ? [
            div('ClaudeResponseActions', [renderCopyButton(entry.id), renderBookmarkButton(entry.id, bookmarked)], {
              ariaLabel: 'Response actions',
              role: 'toolbar',
            }),
          ]
        : []),
      ...(time ? [span('ClaudeMessageTime ClaudeMessageTimeAnswer', time)] : []),
    ]),
  ]
}
