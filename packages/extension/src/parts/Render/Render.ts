/* eslint-disable unicorn/max-nested-calls */

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type {
  CodexThread,
  CodexTurn,
  ThreadItem,
} from '../CodexTypes/CodexTypes.ts'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { flatten } from '../Flatten/Flatten.ts'
import { formatTime } from '../FormatTime/FormatTime.ts'
import { getItemLabel } from '../GetItemLabel/GetItemLabel.ts'
import { getTurnStatusLabel } from '../GetTurnStatusLabel/GetTurnStatusLabel.ts'
import { heading } from '../Heading/Heading.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderComposer } from '../RenderComposer/RenderComposer.ts'
import { renderDetailHeader } from '../RenderDetailHeader/RenderDetailHeader.ts'
import { renderHeader } from '../RenderHeader/RenderHeader.ts'
import { renderLoading } from '../RenderLoading/RenderLoading.ts'
import { renderNewSession } from '../RenderNewSession/RenderNewSession.ts'
import { renderRecentChats } from '../RenderRecentChats/RenderRecentChats.ts'
import { renderRecentChatsButton } from '../RenderRecentChatsButton/RenderRecentChatsButton.ts'
import { renderSession } from '../RenderSession/RenderSession.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const upperCaseLetterRegex = /([A-Z])/g

export type { CodexViewState } from '../ViewState/ViewState.ts'

export const collapsedSessionCount = 6

export const renderViewAll = (state: Readonly<CodexViewState>): TreeNode[] => {
  const count = state.sessions.length
  if (count <= collapsedSessionCount) {
    return []
  }
  return [
    element(
      VirtualDomElements.Button,
      'CodexViewAll',
      [textNode(state.showAllSessions ? 'Show less' : `View all (${count})`)],
      {
        name: state.showAllSessions ? 'showFewerSessions' : 'viewAllSessions',
        onClick: 'handleClick',
      },
    ),
  ]
}

export const getVisibleSessions = (
  state: Readonly<CodexViewState>,
): readonly CodexThread[] =>
  state.showAllSessions
    ? state.sessions
    : state.sessions.slice(0, collapsedSessionCount)

export const renderList = (state: Readonly<CodexViewState>): TreeNode => {
  const content =
    state.sessions.length > 0
      ? div('CodexSessionList', [
          ...getVisibleSessions(state).map((thread) =>
            renderSession(thread, state.stoppingThreadId === thread.id),
          ),
          ...renderViewAll(state),
        ])
      : div('CodexEmpty', [
          heading(3, 'CodexEmptyTitle', 'No Codex sessions yet'),
          paragraph(
            'CodexEmptyText',
            'Start a session to ask Codex to work in this workspace.',
          ),
        ])
  return div('CodexRoot', [
    renderHeader('Chats', [
      renderRecentChatsButton(state),
      iconButton('refresh', 'Refresh sessions', 'CodexRefreshButton'),
      iconButton('newSession', 'New session', 'CodexNewSessionButton'),
    ]),
    ...(state.error
      ? [div('CodexError', [paragraph('CodexErrorMessage', state.error)])]
      : []),
    state.loading && state.sessions.length === 0 ? renderLoading() : content,
    ...(!state.loading || state.sessions.length > 0
      ? [renderComposer(state)]
      : []),
    ...renderRecentChats(state),
  ])
}

export const getItemText = (item: Readonly<ThreadItem>): string => {
  const record: Readonly<Record<string, unknown>> = item
  if (item.type === 'userMessage' && Array.isArray(record.content)) {
    return record.content
      .filter(
        (entry): entry is { readonly text: string; readonly type: 'text' } =>
          Boolean(
            entry &&
            typeof entry === 'object' &&
            'type' in entry &&
            entry.type === 'text' &&
            'text' in entry &&
            typeof entry.text === 'string',
          ),
      )
      .map((entry) => entry.text)
      .join('\n')
  }
  if (
    (item.type === 'agentMessage' || item.type === 'plan') &&
    typeof record.text === 'string'
  ) {
    return record.text
  }
  if (item.type === 'commandExecution' && typeof record.command === 'string') {
    return record.command
  }
  return item.type.replaceAll(upperCaseLetterRegex, ' $1').trim()
}

export const renderItem = (item: Readonly<ThreadItem>): TreeNode =>
  div(`CodexTranscriptItem CodexTranscriptItem${item.type}`, [
    span('CodexTranscriptLabel', getItemLabel(item)),
    paragraph('CodexTranscriptText', getItemText(item)),
  ])

/**
Completed turns are shown as plain transcript items; only turns that are still
running or did not complete get a small status line.
*/
export const renderTurn = (turn: Readonly<CodexTurn>): TreeNode =>
  div('CodexTurn', [
    ...(turn.status === 'completed'
      ? []
      : [
          div('CodexTurnHeader', [
            span('CodexTurnStatus', getTurnStatusLabel(turn.status)),
            span('CodexTurnTime', formatTime(turn.startedAt || 0)),
          ]),
        ]),
    ...turn.items.map(renderItem),
    ...(turn.error?.message
      ? [paragraph('CodexErrorMessage', turn.error.message)]
      : []),
  ])

export const renderDetail = (state: Readonly<CodexViewState>): TreeNode => {
  const thread = state.selectedSession
  if (!thread) {
    return renderList(state)
  }
  return div('CodexRoot', [
    renderDetailHeader(state, thread),
    div('CodexDetailMeta CodexVisuallyHidden', [
      paragraph('CodexDetailCwd', thread.cwd),
      span('CodexDetailId', thread.id),
    ]),
    ...(state.error ? [paragraph('CodexErrorMessage', state.error)] : []),
    div(
      'CodexTranscript',
      thread.turns.length > 0
        ? thread.turns.map(renderTurn)
        : [paragraph('CodexEmptyText', 'This session has no turns yet.')],
    ),
    renderComposer(state),
    ...renderRecentChats(state),
  ])
}

export const render = (
  state: Readonly<CodexViewState>,
): ReturnType<typeof flatten> => {
  if (state.mode === 'new') {
    return flatten(renderNewSession(state))
  }
  if (state.mode === 'detail') {
    return flatten(renderDetail(state))
  }
  return flatten(renderList(state))
}
